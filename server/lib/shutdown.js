import MongoService from '../connections/mongodb.js';
import MongooseService from '../connections/mongoose.js';
import RedisService from '../connections/redis.js';

export const handleShutdown = async (signal, server = null) => {
    console.log(`\n🔄 Received ${signal}. Shutting down gracefully...`);

    try {
        // Close HTTP server first if provided
        if (server) {
            await new Promise((resolve) => {
                server.close(() => {
                    console.log('🔄 HTTP server closed');
                    resolve();
                });
            });
        }

        // Close connections in parallel
        await Promise.all([MongoService.close(), RedisService.close(), MongooseService.close()]);

        console.log('✅ All connections closed successfully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};
