import crypto from 'crypto';
import { redis } from '../connections/redis.js';

const LIMIT = Number(process.env.REDIS_LIMIT || 10);
const WINDOW = Number(process.env.REDIS_WINDOW || 60);

const hashIp = (ip) => crypto.createHash('sha256').update(ip).digest('hex');

export const rateLimiter = async (req, res, next) => {
    const now = Date.now();
    const windowStart = now - WINDOW * 1000;
    const key = `rate_limit:${hashIp(req.ip)}`;
    const requestId = `${now}-${Math.random().toString(36).substr(2, 9)}`;

    try {
        const pipeline = redis.pipeline();

        // Remove expired entries
        pipeline.zremrangebyscore(key, 0, windowStart);
        // Add current request
        pipeline.zadd(key, now, requestId);
        // Get current count
        pipeline.zcard(key);
        // Get oldest entry for retry-after calculation
        pipeline.zrange(key, 0, 0, 'WITHSCORES');
        // Set expiration
        pipeline.expire(key, WINDOW + 1);

        const [, , countRes, oldestRes] = await pipeline.exec();
        const count = countRes[1];

        if (count > LIMIT) {
            // Get the oldest timestamp, fallback to current time if no entries
            const oldestEntry = oldestRes[1];
            const oldestTimestamp = oldestEntry && oldestEntry.length > 0 ? Number(oldestEntry[1]) : now;

            const retryAfterSeconds = Math.ceil((oldestTimestamp + WINDOW * 1000 - now) / 1000);
            const resetTimestamp = Math.ceil((oldestTimestamp + WINDOW * 1000) / 1000);

            res.set({
                'Retry-After': retryAfterSeconds,
                'X-RateLimit-Limit': LIMIT,
                'X-RateLimit-Remaining': 0,
                'X-RateLimit-Reset': resetTimestamp,
            });

            return res.status(429).json({
                error: 'Rate limit exceeded',
                message: `Too many requests. Limit: ${LIMIT} requests per ${WINDOW} seconds`,
                retryAfter: retryAfterSeconds,
            });
        }

        const resetTimestamp = Math.ceil((now + WINDOW * 1000) / 1000);

        res.set({
            'X-RateLimit-Limit': LIMIT,
            'X-RateLimit-Remaining': LIMIT - count,
            'X-RateLimit-Reset': resetTimestamp,
        });

        next();
    } catch (err) {
        console.error('Rate limiter error:', err);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Rate limiter temporarily unavailable',
        });
    }
};
