import express from 'express';
import * as CameraController from './camera.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

router.use(protect('admin'));

router.get('/', CameraController.getCameras);
router.post('/', CameraController.addCamera);
router.delete('/:cameraId', CameraController.deleteCamera);
router.patch('/:cameraId/allow', CameraController.allowCamera);
router.patch('/:cameraId/block', CameraController.blockCamera);

export default router;
