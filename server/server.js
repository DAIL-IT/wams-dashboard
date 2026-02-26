import './config/env.js';
import path from 'path';
import http from 'http';
import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';

import MongooseService from './connections/mongoose.js';
import MongoService from './connections/mongodb.js';
import RedisService, { ioredis, redis } from './connections/redis.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/user/user.routes.js';
import productRoutes from './modules/product/product.routes.js';
import cameraRoutes from './modules/camera/camera.routes.js';
import scanRoutes from './modules/scan/scan.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import layoutRoutes from './modules/layout/layout.routes.js';
import droneRoutes from './modules/drone/drone.routes.js';
import flightRoutes from './modules/flight/flight.routes.js';

import { handleShutdown } from './lib/shutdown.js';
import { rateLimiter } from './middlewares/rate-limit.js';
import { handleError, handleNotFound } from './middlewares/error-handler.js';
import { initializeWebSocketServer } from './services/websocket.js';
import { buildInitialInventoryCache } from './modules/inventory/inventory.service.js';

// await MongoService.init(process.env.MONGODB_URL);
await MongooseService.init(process.env.MONGODB_URL);
await RedisService.initRedisClient(process.env.REDIS_URL);
await RedisService.initIORedisClient(process.env.REDIS_URL);

const app = express();

app.use(cors());
process.env.NODE_ENV === 'development' ? app.use(morgan('dev')) : app.use(helmet());
// app.use(rateLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));
app.use(cookieParser());
app.use(compression({ level: 6, threshold: 1024, memLevel: 8 }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/', (req, res) => {
    res.json({ msg: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/product', productRoutes);
app.use('/api/camera', cameraRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/layout', layoutRoutes);
app.use('/api/drone', droneRoutes);
app.use('/api/flight', flightRoutes);

app.use(handleNotFound);
app.use(handleError);

const server = http.createServer(app);
initializeWebSocketServer(server);

server.listen(process.env.PORT, async () => {
    try {
        const port = server.address().port;
        console.log(`✅ Server and WebSocket running at http://localhost:${port}`);
        console.log('⏳ Building initial inventory cache...');
        await buildInitialInventoryCache();
        console.log('✅ Initial inventory cache built successfully.');
    } catch (error) {
        console.error('❌ Failed to start the server or build cache:', error);
        process.exit(1);
    }
});

process.on('SIGINT', (signal) => handleShutdown(signal, server));
process.on('SIGTERM', (signal) => handleShutdown(signal, server));
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    handleShutdown('unhandledRejection', server);
});
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaughtception:', error);
    handleShutdown('uncaughtException', server);
});
