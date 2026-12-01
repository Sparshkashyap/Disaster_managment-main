/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { z } from 'zod';
import { AlertModel } from '../models/Alert.js';
import { NotificationModel } from '../models/Notification.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';

export const notificationRoutes = Router();
notificationRoutes.use(requireAuth);

function serializeNotification(item: any) { return { id: String(item._id), title: item.title, message: item.message, type: item.type, read: item.read, at: new Date(item.at).toISOString(), link: item.link }; }
notificationRoutes.get('/', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  const items = await NotificationModel.find({ userId: auth.id }).sort({ at: -1 }).limit(100);
  res.json({ success: true, data: items.map(serializeNotification), message: 'Notifications retrieved' });
});
notificationRoutes.patch('/:id/read', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  const item = await NotificationModel.findOne({ _id: req.params.id, userId: auth.id });
  if (!item) throw new AppError(404, 'Notification not found', 'NOT_FOUND');
  item.read = true; await item.save();
  res.json({ success: true, data: null, message: 'Notification marked read' });
});
notificationRoutes.post('/read-all', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  await NotificationModel.updateMany({ userId: auth.id, read: false }, { $set: { read: true } });
  res.json({ success: true, data: null, message: 'All notifications marked read' });
});

export const alertRoutes = Router();
alertRoutes.get('/', requireAuth, async (_req, res) => {
  const now = new Date();
  const alerts = await AlertModel.find({ expiresAt: { $gt: now } }).sort({ issuedAt: -1 });
  res.json({ success: true, data: alerts.map((item) => ({ id: String(item._id), title: item.title, level: item.level, area: item.area, description: item.description, issuedAt: item.issuedAt.toISOString(), expiresAt: item.expiresAt.toISOString() })), message: 'Alerts retrieved' });
});
alertRoutes.post('/', requireAuth, async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  if (auth.role !== 'admin') throw new AppError(403, 'Only admins may create alerts', 'FORBIDDEN');
  const body = z.object({ title: z.string().trim().min(3).max(120), message: z.string().trim().min(5).max(500), type: z.enum(['watch','alert','warning']).default('alert'), area: z.string().trim().min(2).max(200).default('All regions'), expiresAt: z.string().datetime().optional(), lat: z.number().min(-90).max(90).optional(), lng: z.number().min(-180).max(180).optional(), radiusKm: z.number().positive().optional() }).parse(req.body);
  const alert = await AlertModel.create({ title: body.title, level: body.type, area: body.area, description: body.message, issuedAt: new Date(), expiresAt: body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 86400000), ...(body.lat !== undefined && body.lng !== undefined ? { location: { type: 'Point', coordinates: [body.lng, body.lat] }, radiusKm: body.radiusKm } : {}) });
  res.status(201).json({ success: true, data: { id: String(alert._id), title: alert.title, level: alert.level, area: alert.area, description: alert.description, issuedAt: alert.issuedAt.toISOString(), expiresAt: alert.expiresAt.toISOString() }, message: 'Alert created' });
});
