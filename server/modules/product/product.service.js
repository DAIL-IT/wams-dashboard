import mongoose from 'mongoose';
import { ProductModel } from './product.model.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { ERROR } from '../../lib/errorConstants.js';

export const addProduct = async (productData) => {
    const productExist = await ProductModel.exists({ barcode: productData.barcode });

    if (!!productExist) {
        throw new ErrorHandler(ERROR.GENERAL.DUPLICATE_VALUE);
    }

    const newProduct = await ProductModel.create(productData);

    return newProduct;
};

export const removeProduct = async (productId) => {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    const product = await ProductModel.findByIdAndDelete(productId);

    if (!product) {
        throw new ErrorHandler(ERROR.GENERAL.RESOURCE_NOT_FOUND);
    }

    return product;
};

export const getProducts = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Search Filters
    const filter = {};
    if (query.barcode) filter.barcode = query.barcode;

    const [products, total] = await Promise.all([ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), ProductModel.countDocuments(filter)]);

    return {
        products,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};
