import { asyncHandler } from '../lib/async-handler.js';
import { verifyAccessToken } from '../lib/jwt.js';
import { ErrorHandler } from './error-handler.js';

/**
 * Protect middleware with optional role-based access.
 * @param {...string} roles - Allowed roles (optional).
 */
export const protect = (...roles) =>
    asyncHandler(async (req, res, next) => {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            throw new ErrorHandler(401, 'TOKEN_MISSING', 'Authorization token is required');
        }

        try {
            const decoded = verifyAccessToken(token);

            // JWT should have { id, role }
            req.user = { id: decoded.id, role: decoded.role };

            // If roles are provided → enforce check
            if (roles.length > 0 && !roles.includes(decoded.role)) {
                throw new ErrorHandler(403, 'FORBIDDEN', `Role '${decoded.role}' is not allowed to access this resource`);
            }

            next();
        } catch (err) {
            if (err.name === 'TokenExpiredError') {
                throw new ErrorHandler(401, 'TOKEN_EXPIRED', 'Access token has expired');
            }
            throw new ErrorHandler(401, 'TOKEN_INVALID', 'Not authorized');
        }
    });
