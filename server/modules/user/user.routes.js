import express from 'express';
import * as UserController from './user.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

router.get('/me', protect(), UserController.getUser);
router.post('/register', UserController.register);

// Admin routes
router.get('/', protect('admin'), UserController.getUsers);
router.delete('/:userId', protect('admin'), UserController.deleteUser);

export default router;
