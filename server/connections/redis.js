import { createClient } from 'redis';
import IORedis from 'ioredis';

class RedisService {
    static redisClient;
    static ioredisClient;

    static async initRedisClient(redisUrl) {
        if (this.redisClient) return this.redisClient;

        this.redisClient = createClient({ url: redisUrl });

        this.redisClient.on('connect', () => console.log('✅ @redis/client connected'));
        this.redisClient.on('error', (err) => console.error('❌ @redis/client error:', err));

        await this.redisClient.connect();
        return this.redisClient;
    }

    static initIORedisClient(redisUrl) {
        if (this.ioredisClient) return this.ioredisClient;

        this.ioredisClient = new IORedis(redisUrl, {
            retryStrategy: (times) => {
                if (times > 5) return null;
                return Math.min(times * 200, 2000);
            },
            maxRetriesPerRequest: null,
        });

        this.ioredisClient.on('connect', () => console.log('✅ ioredis connected'));
        this.ioredisClient.on('error', (err) => console.error('❌ ioredis error:', err));

        return this.ioredisClient;
    }

    static async close() {
        if (this.redisClient) {
            await this.redisClient.quit();
            this.redisClient = null;
            console.log('👋 @redis/client disconnected');
        }

        if (this.ioredisClient) {
            await this.ioredisClient.quit();
            this.ioredisClient = null;
            console.log('👋 ioredis disconnected');
        }
    }
}

export const redis = new Proxy(
    {},
    {
        get(_, prop) {
            if (!RedisService.redisClient) {
                throw new Error('@redis/client not initialized. Call RedisService.init() first.');
            }
            return RedisService.redisClient[prop];
        },
        set(_, prop, value) {
            if (!RedisService.redisClient) {
                throw new Error('@redis/client not initialized.');
            }
            RedisService.redisClient[prop] = value;
            return true;
        },
    }
);

export const ioredis = new Proxy(
    {},
    {
        get(_, prop) {
            if (!RedisService.ioredisClient) {
                throw new Error('ioredis not initialized. Call RedisService.init() first.');
            }
            return RedisService.ioredisClient[prop];
        },
        set(_, prop, value) {
            if (!RedisService.ioredisClient) {
                throw new Error('ioredis not initialized.');
            }
            RedisService.ioredisClient[prop] = value;
            return true;
        },
    }
);

export default RedisService;
