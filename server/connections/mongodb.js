import { MongoClient } from 'mongodb';

class MongoService {
    static client;
    static _db;

    static async init(uri) {
        if (this._db) return this._db;

        if (!uri) throw new Error('❌ Mongo URI not provided');

        this.client = new MongoClient(uri, {
            maxPoolSize: 10, // Max connections per instance
            minPoolSize: 2, // Always keep minimum open
            maxIdleTimeMS: 30000, // Close idle connections
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            readPreference: 'secondaryPreferred',
            readConcern: { level: 'majority' },
        });

        await this.client.connect();
        this._db = this.client.db();
        console.log(`✅ MongoDB connected: ${this._db.databaseName}`);

        this.client.on('close', () => {
            console.warn(`⚠️ MongoDB disconnected: ${this._db.databaseName}`);
        });

        // Update the exported db reference
        db._instance = this._db;
        return this._db;
    }

    static get db() {
        if (!this._db) throw new Error('MongoDB not initialized. Call MongoService.init() first.');
        return this._db;
    }

    static async close() {
        if (this.client) {
            await this.client.close();
            this.client = null;
            this._db = null;
            db._instance = null; // Clear the exported reference
            console.log('👋 MongoDB disconnected cleanly');
        }
    }
}

// Proxy object that always points to the current db instance
export const db = new Proxy(
    {},
    {
        get(target, prop) {
            if (!MongoService._db) {
                throw new Error('MongoDB not initialized. Call MongoService.init() first.');
            }
            return MongoService._db[prop];
        },

        set(target, prop, value) {
            if (!MongoService._db) {
                throw new Error('MongoDB not initialized. Call MongoService.init() first.');
            }
            MongoService._db[prop] = value;
            return true;
        },
    }
);

export default MongoService;
