import { Router } from 'express';
import { z } from 'zod';
import { UserModel } from '../models/User.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';

/* eslint-disable @typescript-eslint/no-explicit-any */

export const userRoutes = Router();
userRoutes.use(requireAuth);

function serialize(user: any) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role, phone: user.phone, avatarUrl: user.avatarUrl, approved: user.approved, agency: user.agency, specialization: user.specialization, availability: user.availability ?? user.responderProfile?.availability, locationLabel: user.locationLabel, active: user.active, createdAt: new Date(user.createdAt).toISOString() };
}

userRoutes.get('/', requireRole('admin'), async (req, res) => {
  const query = z.object({ search: z.string().optional(), role: z.enum(['citizen','responder','admin']).optional(), status: z.enum(['active','inactive']).optional(), page: z.coerce.number().int().positive().default(1), pageSize: z.coerce.number().int().positive().max(100).default(10) }).parse(req.query);
  const filter: Record<string, unknown> = {};
  if (query.role) filter.role = query.role;
  if (query.status) filter.active = query.status === 'active';
  if (query.search) { const safe = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const re = new RegExp(safe, 'i'); filter.$or = [{ name: re }, { email: re }, { agency: re }]; }
  const total = await UserModel.countDocuments(filter);
  const users = await UserModel.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize);
  res.json({ success: true, data: { items: users.map(serialize), total, page: query.page, pageSize: query.pageSize, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) }, message: 'Users retrieved' });
});

userRoutes.patch('/:id/status', requireRole('admin'), async (req, res) => {
  const { active } = z.object({ active: z.boolean() }).parse(req.body);
  const user = await UserModel.findById(req.params.id);
  if (!user) throw new AppError(404, 'User not found', 'NOT_FOUND');
  user.active = active;
  await user.save();
  res.json({ success: true, data: serialize(user), message: active ? 'User activated' : 'User deactivated' });
});

userRoutes.post('/:id/approve', requireRole('admin'), async (req, res) => {
  const user = await UserModel.findOne({ _id: req.params.id, role: 'responder' });
  if (!user) throw new AppError(404, 'Responder not found', 'NOT_FOUND');
  user.approved = true;
  await user.save();
  res.json({ success: true, data: serialize(user), message: 'Responder approved' });
});

userRoutes.post('/:id/reject', requireRole('admin'), async (req, res) => {
  const user = await UserModel.findOne({ _id: req.params.id, role: 'responder' });
  if (!user) throw new AppError(404, 'Responder not found', 'NOT_FOUND');
  user.active = false;
  await user.save();
  res.json({ success: true, data: serialize(user), message: 'Responder rejected and deactivated' });
});

userRoutes.patch('/me', async (req, res) => {
  const auth = (req as AuthenticatedRequest).auth!;
  const body = z.object({ name: z.string().trim().min(2).max(100).optional(), phone: z.string().max(30).optional(), avatarUrl: z.string().url().optional(), locationLabel: z.string().max(200).optional() }).parse(req.body);
  const user = await UserModel.findById(auth.id);
  if (!user) throw new AppError(404, 'User not found', 'NOT_FOUND');
  Object.assign(user, body);
  await user.save();
  res.json({ success: true, data: serialize(user), message: 'Profile updated' });
});
