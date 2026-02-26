import express from 'express';
import * as InventoryController from './inventory.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

router.use(protect());

router.get('/', InventoryController.getInventory);

router.get('/:zoneId/tree', InventoryController.getInventoryTree);

router.delete('/reset-inventory', InventoryController.resetInventory);

export default router;
