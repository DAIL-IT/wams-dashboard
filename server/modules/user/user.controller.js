import * as UserService from './user.service.js';
import { asyncHandler } from '../../lib/async-handler.js';

export const register = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const userExist = await UserService.userExists(email, 'email');

    if (userExist) {
        res.status(400).json({
            success: true,
            message: 'Already registered',
        });
    } else {
        const user = await UserService.createUser(req.body);

        res.status(201).json({
            success: true,
            message: 'User registered',
        });
    }
});

export const getUser = asyncHandler(async (req, res) => {
    const user = await UserService.getUserById(req.user.id);

    res.status(200).json({
        success: true,
        message: 'User fetched',
        data: user,
    });
});

export const getUsers = asyncHandler(async (req, res) => {
    const users = await UserService.getUsers();

    res.status(200).json({
        success: true,
        message: 'Users fetched successfully',
        data: users,
    });
});

export const deleteUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    await UserService.deleteUser(userId);

    res.status(200).json({
        success: true,
        message: 'User deleted successfully',
    });
});
