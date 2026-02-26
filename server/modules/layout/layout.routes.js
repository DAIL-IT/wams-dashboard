import express from 'express';
import * as LayoutController from './layout.controller.js';

const router = express.Router();

/**
 * POST /api/layout
 * Saves or updates a layout configuration. The entire config should be in the body.
 */
router.post('/', LayoutController.saveLayout);

/**
 * GET /api/layout/:zoneId
 * Fetches the layout configuration for a specific zone.
 */
router.get('/:zoneId', LayoutController.getLayout);

/**
 * GET /api/layout/
 * Fetches all zones as list.
 */
router.get('/', LayoutController.getZones);

export default router;
