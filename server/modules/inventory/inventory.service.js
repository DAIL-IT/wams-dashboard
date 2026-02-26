import { ObjectId } from 'mongodb';
import { logger } from '../../lib/logger.js';
import { ScanModel } from '../scan/scan.model.js';
import { InventoryModel } from './inventory.model.js';
import { redis, ioredis } from '../../connections/redis.js';
import { LayoutModel } from '../layout/layout.model.js';
import mongoose from 'mongoose';
import { promises as fs } from 'fs';
import path from 'path';

const LIVE_INVENTORY_KEY = 'inventory:live';
/**
 * Retrieves a paginated list of inventory items.
 * @param {object} query - The query parameters for filtering and pagination.
 * @returns {Promise<object>} An object containing inventory and pagination info.
 */
export const getInventory = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (query.barcode) {
        // Use a regex for partial matching on barcode
        filter.barcode = { $regex: query.barcode, $options: 'i' };
    }

    const [inventory, total] = await Promise.all([InventoryModel.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(), InventoryModel.countDocuments(filter)]);

    return {
        inventory,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getInventoryForZone = async (zoneId) => {
    logger.debug(`Fetching inventory tree for Zone: ${zoneId}`);
    try {
        // 1. Fetch the static layout structure from MongoDB
        const layoutConfig = await LayoutModel.findOne({ zoneId }).lean();
        if (!layoutConfig) {
            throw new Error(`Layout configuration for zone ${zoneId} not found.`);
        }

        // 2. Fetch the live inventory data from the RedisJSON cache
        const redisKey = `inventory:${zoneId}`;

        const inventoryData = await redis.json.get(redisKey, '$');

        if (!inventoryData || inventoryData.length === 0) {
            logger.warn(`Inventory cache for zone ${zoneId} is empty or not found.`);
            // If there's no live data, return the layout with an empty inventory structure
            // so the UI can still render the empty racks.
            return {
                layoutConfig,
                inventoryData: { aisles: layoutConfig.aisles.map((a) => ({ id: a.id, racks: {} })) },
            };
        }

        // 3. Return the combined data. The redis.json.get command returns an array,
        // so we take the first element which is our root object.
        return { layoutConfig, inventoryData };
    } catch (error) {
        logger.error({ msg: `Failed to get inventory tree for zone ${zoneId}`, err: error });
        // Re-throw the error to be caught by the global error handler
        throw error;
    }
};

/**
 * Processes an individual incoming scan in real-time, updating the live inventory in Redis.
 * @param {object} scanData - The scan data, e.g., { barcode: '12345', locationString: 'A1-R1-L1' }.
 */
export const processIncomingScan = async (scanData) => {
    const { barcode, locationString } = scanData;

    // 1. Validate and parse the location string
    const parts = locationString.split('-');
    if (parts.length < 3) {
        logger.warn(`Invalid locationString received, skipping: ${locationString}`);
        return;
    }
    const [aisleId, rackId, levelId] = parts;
    const redisPath = `.${aisleId}.${rackId}.${levelId}`;

    try {
        // ✅ 0. Ensure root object exists
        await redis.json.set(LIVE_INVENTORY_KEY, '$', {}, { NX: true });

        // 2. Ensure the path exists in the RedisJSON object before updating
        // This is an "upsert" operation. It creates the nested objects if they don't exist.
        await redis.json.set(LIVE_INVENTORY_KEY, `.${aisleId}`, {}, { NX: true });
        await redis.json.set(LIVE_INVENTORY_KEY, `.${aisleId}.${rackId}`, {}, { NX: true });
        await redis.json.set(LIVE_INVENTORY_KEY, redisPath, { count: 0, items: [] }, { NX: true });

        // 3. Atomically update the count and add the item to the list
        const transaction = redis.multi();
        transaction.json.numIncrBy(LIVE_INVENTORY_KEY, `${redisPath}.count`, 1);
        transaction.json.arrAppend(LIVE_INVENTORY_KEY, `${redisPath}.items`, barcode);

        await transaction.exec();

        logger.info(`Processed scan for barcode ${barcode} at ${locationString}`);

        // 4. Publish a specific update notification to the WebSocket channel
        const updateMessage = {
            type: 'INVENTORY_ITEM_ADDED',
            payload: {
                aisleId,
                rackId,
                levelId,
                item: barcode,
            },
        };

        await redis.publish('inventory:updates', JSON.stringify(updateMessage));

        logger.debug(`📢 Published INVENTORY_ITEM_ADDED notification for ${locationString}.`);
    } catch (error) {
        logger.error({ msg: `Failed to process incoming scan for ${locationString}`, err: error });
        // Optionally, re-throw or handle the error
        throw error;
    }
};
/**
 * (Optional but Recommended) Adapts the initial cache build to the new simplified structure.
 * This runs once on server startup to sync Redis with MongoDB.
 */
export const buildInitialInventoryCache = async () => {
    logger.info('--- 🚀 Starting initial ScanModel cache build... ---');
    try {
        // 1. Read and group scan data
        const groupedScans = await ScanModel.aggregate([
            { $match: { locationString: { $exists: true, $ne: '' } } },
            {
                $addFields: {
                    locationParts: { $split: ['$locationString', '-'] },
                },
            },
            { $match: { $expr: { $gte: [{ $size: '$locationParts' }, 3] } } },
            {
                $group: {
                    _id: {
                        aisleId: { $arrayElemAt: ['$locationParts', 0] },
                        rackId: { $arrayElemAt: ['$locationParts', 1] },
                        levelId: { $arrayElemAt: ['$locationParts', 2] },
                    },
                    items: { $push: '$barcode' },
                },
            },
        ]);

        if (!groupedScans.length) {
            logger.warn('⚠️ No scans found. Cache will be empty.');
            await redis.json.set(LIVE_INVENTORY_KEY, '$', {});
            return;
        }

        // 2. Create structured object
        const liveScanCache = {};
        for (const scan of groupedScans) {
            const { aisleId, rackId, levelId } = scan._id;
            if (!liveScanCache[aisleId]) liveScanCache[aisleId] = {};
            if (!liveScanCache[aisleId][rackId]) liveScanCache[aisleId][rackId] = {};
            liveScanCache[aisleId][rackId][levelId] = {
                count: scan.items.length,
                items: scan.items,
            };
        }

        await redis.json.set(LIVE_INVENTORY_KEY, '$', liveScanCache);
        logger.info('--- 🎉 Initial simplified inventory cache build complete. ---');
    } catch (error) {
        logger.error({ msg: '❌ CRITICAL: Initial simplified cache build failed.', err: error });
    }
};

export const resetInventory = async () => {
    const uploadPath = path.join(process.cwd(), 'uploads', 'scans');

    try {
        // 1. Remove uploads/scans folder and recreate it
        await fs.rm(uploadPath, { recursive: true, force: true });
        await fs.mkdir(uploadPath, { recursive: true });
        console.log('✅ uploads/scans cleared');

        // 2. Remove live inventory from Redis
        await redis.json.del('inventory:live');
        console.log('✅ Redis: inventory:live deleted');

        // 3. Remove all docs in ScanModel (MongoDB)
        await ScanModel.deleteMany({});
        console.log('✅ MongoDB: ScanModel collection cleared');

        return { success: true, message: 'System reset successfully ✅' };
    } catch (err) {
        console.error('❌ Error during system reset:', err);
        return { success: false, message: 'System reset failed ❌', error: err };
    }
};
