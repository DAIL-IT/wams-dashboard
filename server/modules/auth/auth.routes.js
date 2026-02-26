import express from 'express';
import * as AuthController from './auth.controller.js';

const router = express.Router();

router.post('/email', AuthController.emailLogin);
router.post('/refresh', AuthController.refreshToken);

export default router;
