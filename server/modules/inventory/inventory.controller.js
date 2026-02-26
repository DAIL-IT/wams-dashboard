import * as InventoryService from './inventory.service.js';
import { asyncHandler } from '../../lib/async-handler.js';
import { redis } from '../../connections/redis.js';
import { LayoutModel } from '../layout/layout.model.js';
import { logger } from '../../lib/logger.js';

export const getInventory = asyncHandler(async (req, res) => {
    const result = await InventoryService.getInventory(req.query);

    res.status(200).json({
        success: true,
        message: 'Items retrieved successfully.',
        data: result.inventory,
        pagination: result.pagination,
    });
});

export const getInventoryTree = asyncHandler(async (req, res) => {
    const { zoneId } = req.params;

    if (!zoneId) {
        return res.status(400).json({ success: false, message: 'A zone ID is required.' });
    }

    const result = await InventoryService.getInventoryForZone(zoneId);

    res.status(200).json({
        success: true,
        message: 'Inventory tree retrieved successfully.',
        data: result,
    });
});

export const resetInventory = asyncHandler(async (req, res) => {
    const result = await InventoryService.resetInventory();

    res.status(200).json({
        success: true,
        message: 'Inventory reset successfull.',
    });
});
