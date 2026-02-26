import { WebSocketServer, WebSocket } from 'ws';
import { logger } from '../lib/logger.js';
import { ioredis, redis } from '../connections/redis.js';

let wss;
const INVENTORY_UPDATES_CHANNEL = 'inventory:updates';
const LIVE_INVENTORY_KEY = 'inventory:live';

export function initializeWebSocketServer(server) {
    wss = new WebSocketServer({ server });

    // ✅ When client connects → send snapshot
    wss.on('connection', async (ws) => {
        logger.info(`🔌 New WebSocket client connected. Total clients: ${wss.clients.size}`);

        try {
            const inventory = await redis.json.get(LIVE_INVENTORY_KEY);
            ws.send(
                JSON.stringify({
                    channel: 'inventory:snapshot',
                    payload: inventory || {},
                })
            );
            logger.info('📦 Sent initial inventory to new client');
        } catch (err) {
            logger.error('❌ Failed to send initial inventory:', err);
        }

        ws.on('close', () => {
            logger.info(`👋 WebSocket client disconnected. Remaining: ${wss.clients.size}`);
        });
    });

    // ✅ Subscribe to Redis channel
    ioredis.subscribe(INVENTORY_UPDATES_CHANNEL, (err, count) => {
        if (err) {
            logger.error('❌ Failed to subscribe:', err);
            return;
        }
        logger.info(`✅ Subscribed to ${count} Redis channel(s)`);
    });

    // ✅ On Redis message → send event + fresh snapshot
    ioredis.on('message', async (channel, message) => {
        logger.debug(`📡 Message from ${channel}; broadcasting to ${wss.clients.size} clients.`);

        try {
            const event = JSON.parse(message);
            const fullInventory = await redis.json.get(LIVE_INVENTORY_KEY);

            // ✅ First send inventory update event
            const updateBroadcast = JSON.stringify({
                channel: 'inventory:updates',
                event,
            });

            // ✅ Then send a fresh snapshot again
            const snapshotBroadcast = JSON.stringify({
                channel: 'inventory:snapshot',
                payload: fullInventory || {},
            });

            wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(updateBroadcast);
                    client.send(snapshotBroadcast); // ← This is what you wanted
                }
            });

            logger.debug('✅ Sent update + fresh snapshot to all clients.');
        } catch (error) {
            logger.error('❌ Failed to fetch/send inventory:', error);
        }
    });

    logger.info('🚀 WebSocket server initialized.');
}
