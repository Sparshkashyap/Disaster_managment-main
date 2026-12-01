import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRoutes = Router();

healthRoutes.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' }, message: 'Service is healthy' });
});

healthRoutes.get('/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    success: ready,
    data: { ready, database: ready ? 'connected' : 'disconnected' },
    message: ready ? 'Service is ready' : 'Database is not ready',
  });
});
