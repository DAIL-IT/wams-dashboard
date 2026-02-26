import { ScanModel } from './scan.model.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { safeUnlink } from '../../lib/utils.js';
import mongoose from 'mongoose';
import { ERROR } from '../../lib/errorConstants.js';
import { processIncomingScan } from '../inventory/inventory.service.js';
import { logger } from '../../lib/logger.js';

export const createScan = async (scanData) => {
    const newScan = await ScanModel.create(scanData);

    processIncomingScan({
        barcode: scanData.barcode,
        locationString: scanData.locationString,
    }).catch((err) => {
        // Log any errors from the real-time process, but don't fail the API request
        logger.error({ msg: 'Real-time inventory update failed', err });
    });

    return newScan;
};

export const getScanByLocation = async (scanData) => {
    
}

export const getScans = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Search Filters
    const filter = {};
    if (query.flightId) {
        if (!mongoose.Types.ObjectId.isValid(query.flightId)) {
            throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
        }
        filter.flightId = query.flightId;
    }

    const [scans, total] = await Promise.all([ScanModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), ScanModel.countDocuments(filter)]);

    return {
        scans,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const deleteScan = async (scanId) => {
    const scan = await ScanModel.findById(scanId);

    if (!scan) {
        throw new ErrorHandler(404, 'NOT_FOUND', 'Scan not found');
    }

    await Promise.all([safeUnlink(scan.photo), safeUnlink(scan.preview)]);

    await scan.deleteOne();
    return scan;
};

export const getScanAnalytics = async () => {
    try {
        // 1. Total scans
        const totalScans = await ScanModel.countDocuments();

        // 2. Unique barcodes
        const uniqueBarcodes = await ScanModel.distinct('barcode');
        const totalUniqueBarcodes = uniqueBarcodes.filter((b) => b)?.length;

        // 3. Total flagged scans
        const flaggedScans = await ScanModel.countDocuments({ flagged: true });

        // 4. Scans per day (last 7 days)
        const scansPerDay = await ScanModel.aggregate([
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                    },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // 5. Most scanned aisles / racks / levels
        const locationStats = await ScanModel.aggregate([
            {
                $group: {
                    _id: '$locationString',
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 5 }, // top 10 most active locations
        ]);

        // 6. Latest scan timestamp
        const latestScan = await ScanModel.findOne().sort({ createdAt: -1 });

        return {
            success: true,
            analytics: {
                totalScans,
                totalUniqueBarcodes,
                flaggedScans,
                scansPerDay, // [{ _id: '2025-01-12', count: 5 }, ...]
                topLocations: locationStats,
                latestScan: latestScan ? latestScan.createdAt : null,
            },
        };
    } catch (error) {
        console.error('❌ Failed to get analytics', error);
        return { success: false, message: 'Failed to compute analytics', error };
    }
};
