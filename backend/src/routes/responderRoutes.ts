import { Router } from 'express';
import { z } from 'zod';
import { UserModel } from '../models/User.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';

/* eslint-disable @typescript-eslint/no-explicit-any */

export const responderRoutes = Router();
responderRoutes.use(requireAuth);

function serialize(user: any) {
  const profile = user.responderProfile ?? {};
  const loc = profile.location?.coordinates ? profile.location : { coordinates: [0,0], label: user.locationLabel ?? '' };
  return {
    id: String(user._id), name: user.name, agency: profile.agency || user.agency || '',
    specialization: profile.specialization || user.specialization || '',
    availability: user.availability ?? profile.availability ?? 'off_duty',
    location: { lat: loc.coordinates[1] ?? 0, lng: loc.coordinates[0] ?? 0, label: loc.label ?? '' },
    currentIncidentId: profile.currentIncidentId ? String(profile.currentIncidentId) : undefined,
    phone: user.phone ?? '', rating: profile.rating ?? 0,
  };
}

responderRoutes.get('/', async (req, res) => {
  const search = z.string().trim().max(100).optional().parse(req.query.search);
  const filter: Record<string, unknown> = { role: 'responder' };
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(safe, 'i');
    filter.$or = [{ name: re }, { agency: re }, { specialization: re }, { 'responderProfile.agency': re }, { 'responderProfile.specialization': re }];
  }
  const users = await UserModel.find(filter).sort({ name: 1 });
  res.json({ success: true, data: users.map(serialize), message: 'Responders retrieved' });
});

responderRoutes.get('/available', async (_req, res) => {
  const users = await UserModel.find({ role: 'responder', approved: true, active: true, $or: [{ availability: 'available' }, { 'responderProfile.availability': 'available' }] }).sort({ name: 1 });
  res.json({ success: true, data: users.map(serialize), message: 'Available responders retrieved' });
});

responderRoutes.get('/:id', async (req, res) => {
  const user = await UserModel.findOne({ _id: req.params.id, role: 'responder' });
  if (!user) throw new AppError(404, 'Responder not found', 'NOT_FOUND');
  res.json({ success: true, data: serialize(user), message: 'Responder retrieved' });
});

responderRoutes.patch('/:id/availability', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  if (auth.role !== 'admin' && auth.id !== req.params.id) throw new AppError(403, 'You can only change your own availability', 'FORBIDDEN');
  const { availability } = z.object({ availability: z.enum(['available','busy','off_duty']) }).parse(req.body);
  const user = await UserModel.findOne({ _id: req.params.id, role: 'responder' });
  if (!user) throw new AppError(404, 'Responder not found', 'NOT_FOUND');
  if (auth.role === 'responder' && !user.approved) throw new AppError(403, 'Responder account is pending approval', 'FORBIDDEN');
  user.availability = availability;
  if (user.responderProfile) user.responderProfile.availability = availability;
  await user.save();
  res.json({ success: true, data: serialize(user), message: 'Responder availability updated' });
});

responderRoutes.patch('/:id/location', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  if (auth.role !== 'admin' && auth.id !== req.params.id) throw new AppError(403, 'You can only change your own location', 'FORBIDDEN');
  const location = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), label: z.string().trim().min(1).max(200) }).parse(req.body);
  const user = await UserModel.findOne({ _id: req.params.id, role: 'responder' });
  if (!user) throw new AppError(404, 'Responder not found', 'NOT_FOUND');
  user.locationLabel = location.label;
  if (!user.responderProfile) user.responderProfile = { location: { type: 'Point', coordinates: [location.lng, location.lat], label: location.label } } as any;
  else user.responderProfile.location = { type: 'Point', coordinates: [location.lng, location.lat], label: location.label } as any;
  await user.save();
  res.json({ success: true, data: serialize(user), message: 'Responder location updated' });
});
