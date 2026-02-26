import * as CameraService from './camera.service.js';
import { asyncHandler } from '../../lib/async-handler.js';

export const getCameras = asyncHandler(async (req, res) => {
    const result = await CameraService.getCameras(req.query);

    res.status(200).json({
        success: true,
        message: 'Cameras retrieved successfully.',
        data: result.cameras,
        pagination: result.pagination,
    });
});

export const addCamera = asyncHandler(async (req, res) => {
    const cameraData = { ...req.body, addedBy: req.user.id };

    const camera = await CameraService.addCamera(cameraData);

    res.status(201).json({
        success: true,
        message: 'Camera added successfully.',
    });
});

export const allowCamera = asyncHandler(async (req, res) => {
    const { cameraId } = req.params;
    const camera = await CameraService.allowCamera(cameraId);
    res.status(200).json({
        success: true,
        message: 'Camera has been allowed.',
    });
});

export const blockCamera = asyncHandler(async (req, res) => {
    const { cameraId } = req.params;
    const camera = await CameraService.blockCamera(cameraId);
    res.status(200).json({
        success: true,
        message: 'Camera has been blocked.',
    });
});

export const deleteCamera = asyncHandler(async (req, res) => {
    const { cameraId } = req.params;

    await CameraService.deleteCamera(cameraId);

    res.status(200).json({
        success: true,
        message: 'Camera deleted successfully.',
    });
});
