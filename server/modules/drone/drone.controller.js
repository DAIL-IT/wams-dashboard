import * as DroneService from './drone.service.js';
import { asyncHandler } from '../../lib/async-handler.js';

export const registerDrone = asyncHandler(async (req, res) => {
    const droneData = { ...req.body, addedBy: req.user.id };

    const drone = await DroneService.createDrone(droneData);

    res.status(201).json({
        success: true,
        message: 'Drone registered successfully.',
        data: drone,
    });
});

export const getDrones = asyncHandler(async (req, res) => {
    const result = await DroneService.getDrones(req.query);

    res.status(200).json({
        success: true,
        message: 'Drones retrieved successfully.',
        data: result.drones,
        pagination: result.pagination,
    });
});
