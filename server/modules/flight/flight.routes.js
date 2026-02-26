
import express from 'express';
import * as FlightController from './flight.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

// Apply auth middleware to all flight routes
router.use(protect());

router.post('/', FlightController.createFlight);
router.get('/', FlightController.getFlights);
router.get('/:id', FlightController.getFlight);
router.put('/:id', FlightController.updateFlight);

export default router;
