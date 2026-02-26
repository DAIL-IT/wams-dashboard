import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../lib/jwt.js';
import { asyncHandler } from '../../lib/async-handler.js';
import { ERROR } from '../../lib/errorConstants.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import * as UserService from '../user/user.service.js';

export const emailLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await UserService.getUserByEmail(email);
    const passwordMatch = await user.checkPassword(password);

    if (!passwordMatch) {
        throw new ErrorHandler(ERROR.AUTH.INVALID_CREDENTIALS);
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({ accessToken, user: { name: user.name, role: user.role } });
});

export const refreshToken = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        throw new ErrorHandler(ERROR.AUTH.TOKEN_MISSING);
    }

    try {
        const decoded = verifyRefreshToken(refreshToken);

        const user = await UserService.getUserById(decoded.id);

        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return res.json({ accessToken: newAccessToken });
    } catch (err) {
        throw new ErrorHandler(ERROR.AUTH.SESSION_EXPIRED);
    }
});
