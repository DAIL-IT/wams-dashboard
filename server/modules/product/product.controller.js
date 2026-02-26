import * as ProductService from './product.service.js';
import { asyncHandler } from '../../lib/async-handler.js';

export const addProduct = asyncHandler(async (req, res) => {
    const product = await ProductService.addProduct(req.body);

    res.status(201).json({
        success: true,
        message: 'Product added successfully.',
        data: product,
    });
});

export const removeProduct = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    await ProductService.removeProduct(productId);

    res.status(200).json({
        success: true,
        message: 'Product removed successfully.',
    });
});

export const getProducts = asyncHandler(async (req, res) => {
    const result = await ProductService.getProducts(req.query);

    res.status(200).json({
        success: true,
        message: 'Products retrieved successfully.',
        data: result.products,
        pagination: result.pagination,
    });
});
