import express from 'express';
import * as ProductController from './product.controller.js';
import { protect } from '../../middlewares/protect.js';

const router = express.Router();

router.use(protect());

router.post('/', ProductController.addProduct);
router.delete('/:productId', ProductController.removeProduct);
router.get('/', ProductController.getProducts);

export default router;
