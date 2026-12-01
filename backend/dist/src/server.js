import http from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { corsOrigins, env } from './config/env.js';
import { logger } from './config/logger.js';
async function start() {
    await connectDatabase();
    const app = createApp();
    const server = http.createServer(app);
    const io = new SocketServer(server, { cors: { origin: corsOrigins, credentials: true } });
    io.on('connection', (socket) => socket.emit('connected', { success: true }));
    server.listen(env.PORT, () => logger.info({ port: env.PORT }, 'DisasterCloud API listening'));
    const shutdown = async () => {
        io.close();
        await disconnectDatabase();
        server.close(() => process.exit(0));
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
}
start().catch((error) => {
    logger.fatal({ error }, 'Failed to start DisasterCloud API');
    process.exit(1);
});
