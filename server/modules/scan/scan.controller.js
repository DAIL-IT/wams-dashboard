import * as ScanService from './scan.service.js';
import { asyncHandler } from '../../lib/async-handler.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { ERROR } from '../../lib/errorConstants.js';
import { ScanModel } from './scan.model.js';

export const createScan = asyncHandler(async (req, res) => {
    const { sessionId, flightId, barcode, locationString, metadata } = req.body;

    if (!req.files) {
        throw new ErrorHandler(404, 'NOT_FOUND', 'Photo is required');
    }

    const scanData = {
        sessionId,
        flightId,
        barcode,
        locationString,
        metadata: metadata ? JSON.parse(metadata) : {},
        photo: `uploads/scans/${req.files.photo[0].filename}`,
        preview: `uploads/scans/${req.files.preview[0].filename}`,
        flagged: !barcode,
    };

    const newScan = await ScanService.createScan(scanData);

    res.status(201).json({
        success: true,
        message: 'Scan added successfully.',
        data: newScan,
    });
});

export const getScanByLocation = asyncHandler(async (req, res) => {
    const { location } = req.query;

    if (!location) {
        throw new ErrorHandler(404, 'NOT_FOUND', 'location query param is required');
    }

    const scans = await ScanModel.find({ locationString: location }).lean();

    return res.status(200).json({
        count: scans.length,
        location,
        scans,
    });
});

export const getScans = asyncHandler(async (req, res) => {
    const result = await ScanService.getScans(req.query);

    res.status(200).json({
        success: true,
        message: 'Scans retrieved successfully.',
        data: result.scans,
        pagination: result.pagination,
    });
});

export const deleteScan = asyncHandler(async (req, res) => {
    await ScanService.deleteScan(req.params.scanId);

    res.status(200).json({
        success: true,
        message: 'Scan removed successfully.',
    });
});

export const getScanAnalytics = asyncHandler(async (req, res) => {
    const analytics = await ScanService.getScanAnalytics(req.query);

    res.status(200).json(analytics);
});

export const exportScansCsv = asyncHandler(async (req, res) => {
    try {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=scans.csv');

        // Write CSV header
        res.write('barcode,locationString,photo,preview,flagged,createdAt\n');

        // Stream DB records row-by-row
        const cursor = ScanModel.find().cursor();

        for await (const scan of cursor) {
            const row = [scan.barcode ?? '', scan.locationString ?? '', scan.photo ?? '', scan.preview ?? '', scan.flagged ?? false, scan.createdAt ? scan.createdAt.toISOString() : ''].join(',');

            res.write(row + '\n');
        }

        res.end();
    } catch (err) {
        console.error('Export error:', err);
        res.status(500).json({ message: 'Failed to export scans' });
    }
});

export const exportScansJson = asyncHandler(async (req, res) => {
    try {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=scans.json');

        const cursor = ScanModel.find().cursor();

        res.write('[');
        let first = true;

        for await (const scan of cursor) {
            if (!first) res.write(',');
            res.write(JSON.stringify(scan));
            first = false;
        }

        res.write(']');
        res.end();
    } catch (err) {
        console.error('Export error:', err);
        res.status(500).json({ message: 'Failed to export scans' });
    }
});
