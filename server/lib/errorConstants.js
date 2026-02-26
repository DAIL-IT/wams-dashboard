export const ERROR = Object.freeze({
    // --- AUTH ERRORS (4xx) ---
    AUTH: {
        INVALID_CREDENTIALS: {
            statusCode: 401,
            code: 'INVALID_CREDENTIALS',
            message: 'Incorrect email or password.',
        },
        TOKEN_MISSING: {
            statusCode: 400,
            code: 'TOKEN_MISSING',
            message: 'Access Token is required.',
        },
        TOKEN_EXPIRED: {
            statusCode: 401,
            code: 'TOKEN_EXPIRED',
            message: 'Access token has expired.',
        },
        SESSION_EXPIRED: {
            statusCode: 401,
            code: 'SESSION_EXPIRED',
            message: 'Session expired, please login again.',
        },
        UNAUTHORIZED: {
            statusCode: 401,
            code: 'UNAUTHORIZED',
            message: 'You are not authorized to perform this action.',
        },
        FORBIDDEN: {
            statusCode: 403,
            code: 'FORBIDDEN',
            message: 'Access to this resource is forbidden.',
        },
    },

    // --- USER ERRORS (4xx) ---
    USER: {
        NOT_FOUND: {
            statusCode: 404,
            code: 'USER_NOT_FOUND',
            message: 'User not found.',
        },
        DUPLICATE_EMAIL: {
            statusCode: 400,
            code: 'DUPLICATE_EMAIL',
            message: 'A user with this email already exists.',
        },
        ACCOUNT_LOCKED: {
            statusCode: 403,
            code: 'ACCOUNT_LOCKED',
            message: 'Your account is locked. Contact support.',
        },
        ACCOUNT_INACTIVE: {
            statusCode: 403,
            code: 'ACCOUNT_INACTIVE',
            message: 'Your account is not active.',
        },
    },

    // --- GENERAL ERRORS ---
    GENERAL: {
        DUPLICATE_VALUE: {
            statusCode: 400,
            code: 'DUPLICATE_VALUE',
            message: 'Resource with this value already exists.',
        },
        RESOURCE_NOT_FOUND: {
            statusCode: 404,
            code: 'NOT_FOUND',
            message: 'Resource not found.',
        },
        NOT_FOUND: {
            statusCode: 404,
            code: 'ROUTE_NOT_FOUND',
            message: 'The requested route does not exist.',
        },
        INTERNAL_SERVER_ERROR: {
            statusCode: 500,
            code: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected internal server error occurred.',
        },
        INVALID_ID_FORMAT: {
            statusCode: 400,
            code: 'INVALID_ID_FORMAT',
            message: 'The provided ID has an invalid format.',
        },
        BAD_REQUEST: {
            statusCode: 400,
            code: 'BAD_REQUEST',
            message: 'The request could not be processed.',
        },
        SERVICE_UNAVAILABLE: {
            statusCode: 503,
            code: 'SERVICE_UNAVAILABLE',
            message: 'The service is temporarily unavailable. Please try again later.',
        },
        TIMEOUT: {
            statusCode: 504,
            code: 'REQUEST_TIMEOUT',
            message: 'The request timed out.',
        },
    },

    // --- MONGODB ERRORS ---
    MONGODB: {
        DUPLICATE_KEY: {
            statusCode: 400,
            code: 'MONGO_DUPLICATE_KEY',
            message: 'Duplicate key error. A record with this value already exists.',
        },
        CAST_ERROR: {
            statusCode: 400,
            code: 'MONGO_CAST_ERROR',
            message: 'Invalid value type provided.',
        },
        VERSION_CONFLICT: {
            statusCode: 409,
            code: 'VERSION_CONFLICT_ERROR',
            message: 'This document has changed since you last loaded it. Please refresh',
        },
        VALIDATION_ERROR: {
            statusCode: 400,
            code: 'MONGO_VALIDATION_ERROR',
            message: 'Validation failed for one or more fields.',
        },
        CONNECTION_ERROR: {
            statusCode: 500,
            code: 'MONGO_CONNECTION_ERROR',
            message: 'Could not connect to the database.',
        },
        TRANSACTION_ERROR: {
            statusCode: 500,
            code: 'MONGO_TRANSACTION_ERROR',
            message: 'Database transaction failed.',
        },
    },
});
