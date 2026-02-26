import { ERROR } from '../lib/errorConstants.js';
import { logger } from '../lib/logger.js';

class ErrorHandler extends Error {
    constructor(arg1, arg2, arg3) {
        let statusCode, code, message;

        if (typeof arg1 === 'object' && arg1 !== null) {
            // Case: ErrorHandler(ERROR.AUTH.INVALID_CREDENTIALS)
            ({ statusCode = 500, code = 'INTERNAL_ERROR', message = 'Internal server error' } = arg1);
        } else {
            // Case: ErrorHandler(401, 'SESSION_EXPIRED', 'Session expired, please login again')
            statusCode = arg1 || 500;
            code = arg2 || 'INTERNAL_ERROR';
            message = arg3 || 'Internal server error';
        }

        super(message);
        this.statusCode = statusCode;
        this.code = code;

        Error.captureStackTrace(this, this.constructor);
    }
}

const handleNotFound = (req, _res, next) => {
    const error = new ErrorHandler(404, 'ROUTE_NOT_FOUND', `Route ${req.originalUrl} Not Found`);
    next(error);
};

// eslint-disable-next-line
const handleError = (err, req, res, next) => {
    let statusCode = err.statusCode || ERROR.GENERAL.INTERNAL_SERVER_ERROR.statusCode;
    let code = err.code || ERROR.GENERAL.INTERNAL_SERVER_ERROR.code;
    let message = err.message || ERROR.GENERAL.INTERNAL_SERVER_ERROR.message;

    if (err.name === 'BSONError') {
        logger.warn('BSONError: Invalid Id format');
        ({ statusCode, code, message } = ERROR.GENERAL.INVALID_ID_FORMAT);
    }

    if (err.code === 11000) {
        logger.warn('MongoServerError: Duplicate key');
        ({ statusCode, code, message } = ERROR.MONGODB.DUPLICATE_KEY);
    }

    if (err.name === 'VersionError') {
        logger.warn('VersionError: Conflict detected');
        ({ statusCode, code, message } = ERROR.MONGODB.VERSION_CONFLICT);
    }

    logger.error({ code: code, message: message, stack: process.env.NODE_ENV === 'development' ? err.stack : undefined });

    return res.status(statusCode).json({
        success: false,
        code: code,
        message: message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};

export { ErrorHandler, handleError, handleNotFound };
