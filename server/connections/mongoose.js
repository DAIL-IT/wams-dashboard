import mongoose from 'mongoose';

class MongooseService {
    static async init(uri) {
        if (mongoose.connection.readyState === 1) {
            console.log('Mongoose connection is already established.');
            return;
        }

        if (!uri) {
            throw new Error('❌ Mongo URI not provided');
        }

        try {
            mongoose.connection.on('connected', () => {
                console.log(`✅ Mongoose connected to database: ${mongoose.connection.name}`);
            });

            mongoose.connection.on('disconnected', () => {
                console.warn('⚠️ Mongoose disconnected');
            });

            // This catches errors after the initial connection has been established.
            mongoose.connection.on('error', (err) => {
                console.error(`Mongoose runtime error: ${err.message}`);
            });

            const options = {
                maxPoolSize: 10,
                minPoolSize: 2,
                serverSelectionTimeoutMS: 5000,
            };

            await mongoose.connect(uri, options);
        } catch (error) {
            console.error(`❌ Mongoose connection error: ${error.message}`);
            process.exit(1);
        }
    }

    static async close() {
        await mongoose.disconnect();
    }
}

export default MongooseService;
