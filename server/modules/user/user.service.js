import mongoose from 'mongoose';
import { UserModel } from './user.model.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { ERROR } from '../../lib/errorConstants.js';

export const userExists = async (value, field) => {
    return !!(await UserModel.exists({ [field]: value }));
};

export const getUserById = async (userId) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    const user = await UserModel.findById(userId);

    if (!user) {
        throw new ErrorHandler(ERROR.USER.NOT_FOUND);
    }

    return user;
};

export const getUserByEmail = async (email) => {
    const user = await UserModel.findOne({ email }).select('password role name');

    if (!user) {
        throw new ErrorHandler(ERROR.USER.NOT_FOUND);
    }

    return user;
};

export const createUser = async (userData) => {
    const user = new UserModel(userData);
    await user.save();

    return user;
};

export const getUsers = async () => {
    return await UserModel.find().select('-password');
};

export const deleteUser = async (userId) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new ErrorHandler(ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    const user = await UserModel.findByIdAndDelete(userId);

    if (!user) {
        throw new ErrorHandler(ERROR.USER.NOT_FOUND);
    }

    return user;
};
