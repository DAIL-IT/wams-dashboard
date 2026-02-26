import mongoose from 'mongoose';
import crypto from 'crypto';
import { CameraModel } from './camera.model.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { ERROR } from '../../lib/errorConstants.js';

export const addCamera = async (body) => {
    const token = crypto.randomBytes(16).toString('hex');

    const camera = await CameraModel.exists({ uin: body.uin });

    if (!!camera) {
        throw new ErrorHandler(400, 'ALREADY_EXIST', 'Camera already exist.');
    }

    const newCamera = new CameraModel({
        ...body,
        uploadUrl: `/api/scans/${body.uin}?token=${token}`,
        token,
    });

    await newCamera.save();
    return newCamera;
};

export const allowCamera = async (cameraId) => {
    if (!mongoose.Types.ObjectId.isValid(cameraId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    let camera = await CameraModel.findById(cameraId);

    if (!camera) {
        throw new ErrorHandler(ERROR.GENERAL.RESOURCE_NOT_FOUND);
    }

    camera.status = 'allowed';
    await camera.save();
    return camera;
};

export const blockCamera = async (cameraId) => {
    if (!mongoose.Types.ObjectId.isValid(cameraId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    let camera = await CameraModel.findById(cameraId);

    if (!camera) {
        throw new ErrorHandler(ERROR.GENERAL.RESOURCE_NOT_FOUND);
    }

    camera.status = 'blocked';
    await camera.save();
    return camera;
};

export const getCameras = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [cameras, total] = await Promise.all([CameraModel.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), CameraModel.countDocuments({})]);

    return {
        cameras,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const deleteCamera = async (cameraId) => {
    if (!mongoose.Types.ObjectId.isValid(cameraId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    const camera = await CameraModel.findByIdAndDelete(cameraId);

    if (!camera) {
        throw new ErrorHandler(ERROR.GENERAL.RESOURCE_NOT_FOUND);
    }

    return camera;
};
