import express from 'express';
import * as DroneController from './drone.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

router.use(protect());

router.post('/', DroneController.registerDrone);
router.get('/', DroneController.getDrones);

export default router;
