import express from 'express';
import * as ScanController from './scan.controller.js';
import { upload } from '../../lib/multer.js';

const router = express.Router();

router.get('/', ScanController.getScans);

router.get('/by-location', ScanController.getScanByLocation);

router.post(
    '/',
    upload.fields([
        { name: 'photo', maxCount: 1 },
        { name: 'preview', maxCount: 1 },
    ]),
    ScanController.createScan
);

router.delete('/:scanId', ScanController.deleteScan);

router.get('/analytics', ScanController.getScanAnalytics);

router.post('/export/csv', ScanController.exportScansCsv);

router.post('/export/json', ScanController.exportScansJson);

export default router;
