import crypto from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { CounterModel } from '../models/Counter.js';
import { IncidentModel } from '../models/Incident.js';
import { ResourceModel } from '../models/Resource.js';
import { UserModel } from '../models/User.js';
import { NotificationModel } from '../models/Notification.js';
import { ActivityModel } from '../models/Activity.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';
/* eslint-disable @typescript-eslint/no-explicit-any */
export const incidentRoutes = Router();
const statuses = ['reported', 'verified', 'assigned', 'en_route', 'on_site', 'resolved'];
const severities = ['critical', 'high', 'medium', 'low'];
const categories = ['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'other'];
function serializeIncident(value) {
    const obj = typeof value.toObject === 'function' ? value.toObject() : value;
    return {
        id: String(obj._id), code: obj.code, title: obj.title, description: obj.description,
        category: obj.category, severity: obj.severity, status: obj.status,
        location: { lat: obj.location.coordinates[1], lng: obj.location.coordinates[0], label: obj.location.label },
        reportedBy: String(obj.reportedBy?._id ?? obj.reportedBy), reportedByName: obj.reportedByName,
        reportedAt: new Date(obj.reportedAt).toISOString(), images: obj.images ?? [],
        assignedResponderId: obj.assignedResponderId ? String(obj.assignedResponderId._id ?? obj.assignedResponderId) : undefined,
        resourceIds: (obj.resourceIds ?? []).map((id) => String(id._id ?? id)),
        statusHistory: (obj.statusHistory ?? []).map((item) => ({ id: item.id, status: item.status, note: item.note, at: new Date(item.at).toISOString(), by: item.by })),
        affectedPeople: obj.affectedPeople,
    };
}
async function appendStatus(incident, status, note, by) {
    incident.status = status;
    incident.statusHistory.push({ id: crypto.randomUUID(), status, note, at: new Date(), by });
}
incidentRoutes.use(requireAuth);
incidentRoutes.get('/', async (req, res) => {
    const query = z.object({
        status: z.enum(statuses).optional(), severity: z.enum(severities).optional(), category: z.enum(categories).optional(),
        search: z.string().trim().max(100).optional(), assignedResponderId: z.string().optional(), reportedBy: z.string().optional(),
        near: z.string().regex(/^[-+]?[0-9]*\.?[0-9]+,[-+]?[0-9]*\.?[0-9]+$/).optional(), radiusKm: z.coerce.number().positive().max(5000).optional(),
        page: z.coerce.number().int().positive().default(1), pageSize: z.coerce.number().int().positive().max(100).default(10),
    }).parse(req.query);
    const filter = {};
    if (query.status)
        filter.status = query.status;
    if (query.severity)
        filter.severity = query.severity;
    if (query.category)
        filter.category = query.category;
    if (query.assignedResponderId)
        filter.assignedResponderId = query.assignedResponderId;
    if (query.reportedBy)
        filter.reportedBy = query.reportedBy;
    if (query.search) {
        const safe = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(safe, 'i');
        filter.$or = [{ title: re }, { code: re }, { description: re }, { 'location.label': re }];
    }
    if (query.near) {
        const [lat, lng] = query.near.split(',').map(Number);
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180)
            throw new AppError(400, 'Invalid latitude or longitude', 'VALIDATION_ERROR');
        filter.location = { $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: (query.radiusKm ?? 50) * 1000 } };
    }
    const auth = req.auth;
    if (auth.role === 'citizen')
        filter.reportedBy = auth.id;
    if (auth.role === 'responder')
        filter.assignedResponderId = auth.id;
    const total = await IncidentModel.countDocuments(filter);
    const items = await IncidentModel.find(filter).sort({ reportedAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize);
    res.json({ success: true, data: { items: items.map(serializeIncident), total, page: query.page, pageSize: query.pageSize, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) }, message: 'Incidents retrieved' });
});
incidentRoutes.get('/map', async (_req, res) => {
    const items = await IncidentModel.find({}).sort({ reportedAt: -1 }).limit(500).select('code title category severity status location reportedAt');
    res.json({ success: true, data: items.map((item) => { const coords = item.location?.coordinates ?? [0, 0]; return { id: String(item._id), code: item.code, title: item.title, category: item.category, severity: item.severity, status: item.status, location: { lat: coords[1] ?? 0, lng: coords[0] ?? 0, label: item.location?.label ?? '' } }; }), message: 'Map markers retrieved' });
});
incidentRoutes.get('/:id', async (req, res) => {
    const incident = await IncidentModel.findById(req.params.id);
    if (!incident)
        throw new AppError(404, 'Incident not found', 'NOT_FOUND');
    const auth = req.auth;
    if (auth.role === 'citizen' && String(incident.reportedBy) !== auth.id)
        throw new AppError(403, 'You can only view your own incidents', 'FORBIDDEN');
    if (auth.role === 'responder' && String(incident.assignedResponderId) !== auth.id)
        throw new AppError(403, 'This incident is not assigned to you', 'FORBIDDEN');
    res.json({ success: true, data: serializeIncident(incident), message: 'Incident retrieved' });
});
incidentRoutes.post('/', requireRole('citizen', 'admin'), async (req, res) => {
    const payload = z.object({
        title: z.string().trim().min(5).max(100), description: z.string().trim().min(20).max(1000),
        category: z.enum(categories), severity: z.enum(severities),
        location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), label: z.string().trim().min(1).max(200) }),
        images: z.array(z.object({ id: z.string(), name: z.string(), url: z.string(), size: z.number().min(0).max(5 * 1024 * 1024), type: z.enum(['image/jpeg', 'image/png', 'image/webp']) })).max(5).optional(),
        affectedPeople: z.number().int().nonnegative().optional(),
    }).parse(req.body);
    const auth = req.auth;
    const year = new Date().getUTCFullYear();
    const counter = await CounterModel.findOneAndUpdate({ key: `incident:${year}` }, { $inc: { sequence: 1 } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    const code = `DC-${year}-${String(counter.sequence).padStart(3, '0')}`;
    const reporter = await UserModel.findById(auth.id);
    if (!reporter)
        throw new AppError(401, 'Authenticated account not found', 'UNAUTHORIZED');
    const now = new Date();
    const incident = await IncidentModel.create({
        code, title: payload.title, description: payload.description, category: payload.category, severity: payload.severity,
        status: 'reported', location: { type: 'Point', coordinates: [payload.location.lng, payload.location.lat], label: payload.location.label },
        reportedBy: reporter._id, reportedByName: reporter.name, reportedAt: now, images: payload.images ?? [], affectedPeople: payload.affectedPeople,
        resourceIds: [], statusHistory: [{ id: crypto.randomUUID(), status: 'reported', note: 'Incident reported', at: now, by: reporter.name }],
    });
    await ActivityModel.create({ type: 'incident', message: `New ${payload.severity} incident reported — ${payload.title}`, at: now });
    const admins = await UserModel.find({ role: 'admin', active: true }).select('_id');
    await NotificationModel.insertMany(admins.map((admin) => ({ userId: admin._id, title: 'New incident reported', message: `${incident.code}: ${incident.title}`, type: payload.severity === 'critical' ? 'critical' : 'info', read: false, at: now, link: '/admin/incidents' })));
    res.status(201).json({ success: true, data: serializeIncident(incident), message: 'Incident reported successfully' });
});
incidentRoutes.patch('/:id/status', async (req, res) => {
    const { status, note } = z.object({ status: z.enum(statuses), note: z.string().trim().min(1).max(500) }).parse(req.body);
    const auth = req.auth;
    const incident = await IncidentModel.findById(req.params.id);
    if (!incident)
        throw new AppError(404, 'Incident not found', 'NOT_FOUND');
    if (auth.role === 'responder') {
        if (String(incident.assignedResponderId) !== auth.id)
            throw new AppError(403, 'This incident is not assigned to you', 'FORBIDDEN');
        const order = statuses.indexOf(status);
        const current = statuses.indexOf(incident.status);
        if (order !== current + 1)
            throw new AppError(409, 'Responders may only advance incidents one forward step at a time', 'INVALID_STATUS_TRANSITION');
    }
    else if (auth.role !== 'admin')
        throw new AppError(403, 'Only admins or assigned responders may update status', 'FORBIDDEN');
    const user = await UserModel.findById(auth.id);
    await appendStatus(incident, status, note, user?.name ?? auth.name);
    if (status === 'resolved') {
        const session = await mongoose.startSession();
        await session.withTransaction(async () => {
            await IncidentModel.updateOne({ _id: incident._id }, { $set: { status, statusHistory: incident.statusHistory } }, { session });
            await ResourceModel.updateMany({ _id: { $in: incident.resourceIds } }, { $set: { status: 'available', assignedIncidentId: null } }, { session });
            incident.resourceIds = [];
            await UserModel.updateOne({ _id: incident.assignedResponderId }, { $set: { availability: 'available', 'responderProfile.availability': 'available', 'responderProfile.currentIncidentId': null } }, { session });
        });
        await session.endSession();
    }
    else {
        await incident.save();
    }
    await ActivityModel.create({ type: 'status', message: `${incident.code} status updated to ${status}`, at: new Date() });
    res.json({ success: true, data: serializeIncident(incident), message: 'Incident status updated' });
});
incidentRoutes.post('/:id/verify', requireRole('admin'), async (req, res) => {
    req.body = { status: 'verified', note: 'Verified by admin' };
    const incident = await IncidentModel.findById(req.params.id);
    if (!incident)
        throw new AppError(404, 'Incident not found', 'NOT_FOUND');
    const auth = req.auth;
    await appendStatus(incident, 'verified', 'Verified by admin', auth.name);
    await incident.save();
    res.json({ success: true, data: serializeIncident(incident), message: 'Incident verified' });
});
incidentRoutes.post('/:id/assign', requireRole('admin'), async (req, res) => {
    const { responderId } = z.object({ responderId: z.string().min(1) }).parse(req.body);
    const incident = await IncidentModel.findById(req.params.id);
    if (!incident)
        throw new AppError(404, 'Incident not found', 'NOT_FOUND');
    const responder = await UserModel.findById(responderId);
    if (!responder || responder.role !== 'responder')
        throw new AppError(404, 'Responder not found', 'NOT_FOUND');
    if (!responder.approved)
        throw new AppError(409, 'Responder is pending approval', 'RESPONDER_NOT_APPROVED');
    if ((responder.availability ?? responder.responderProfile?.availability) !== 'available')
        throw new AppError(409, 'Responder is not available', 'RESPONDER_UNAVAILABLE');
    if (responder.responderProfile?.currentIncidentId)
        throw new AppError(409, 'Responder already has an active assignment', 'RESPONDER_BUSY');
    const session = await mongoose.startSession();
    await session.withTransaction(async () => {
        if (incident.status === 'reported' || incident.status === 'verified') {
            await appendStatus(incident, 'assigned', 'Responder assigned', 'Admin');
        }
        incident.assignedResponderId = responder._id;
        responder.availability = 'busy';
        if (responder.responderProfile) {
            responder.responderProfile.availability = 'busy';
            responder.responderProfile.currentIncidentId = incident._id;
        }
        responder.responderProfile = responder.responderProfile ?? undefined;
        await incident.save({ session });
        await responder.save({ session });
    });
    await session.endSession();
    await NotificationModel.create({ userId: responder._id, title: 'Incident assigned', message: `${incident.code}: ${incident.title}`, type: 'critical', read: false, at: new Date(), link: '/responder/incidents' });
    await ActivityModel.create({ type: 'assignment', message: `${responder.name} assigned to ${incident.code}`, at: new Date() });
    res.json({ success: true, data: serializeIncident(incident), message: 'Responder assigned' });
});
incidentRoutes.post('/:id/resources', requireRole('admin'), async (req, res) => {
    const { resourceId } = z.object({ resourceId: z.string().min(1) }).parse(req.body);
    const session = await mongoose.startSession();
    let incident;
    await session.withTransaction(async () => {
        incident = await IncidentModel.findById(req.params.id).session(session);
        if (!incident)
            throw new AppError(404, 'Incident not found', 'NOT_FOUND');
        const resource = await ResourceModel.findById(resourceId).session(session);
        if (!resource)
            throw new AppError(404, 'Resource not found', 'NOT_FOUND');
        if (!incident.resourceIds.some((id) => String(id) === resourceId)) {
            if (resource.status !== 'available')
                throw new AppError(409, 'Resource is not available', 'RESOURCE_CONFLICT');
            incident.resourceIds.push(resource._id);
            await incident.save({ session });
        }
        else {
            if (resource.status === 'deployed' && String(resource.assignedIncidentId) === String(incident._id))
                return;
        }
        resource.status = 'deployed';
        resource.assignedIncidentId = incident._id;
        await resource.save({ session });
    });
    await session.endSession();
    await ActivityModel.create({ type: 'resource', message: `Resource allocated to ${incident.code}`, at: new Date() });
    res.json({ success: true, data: serializeIncident(incident), message: 'Resource allocated' });
});
incidentRoutes.delete('/:id/resources/:resourceId', requireRole('admin'), async (req, res) => {
    const session = await mongoose.startSession();
    let incident;
    await session.withTransaction(async () => {
        incident = await IncidentModel.findById(req.params.id).session(session);
        if (!incident)
            throw new AppError(404, 'Incident not found', 'NOT_FOUND');
        const resource = await ResourceModel.findById(req.params.resourceId).session(session);
        if (!resource)
            throw new AppError(404, 'Resource not found', 'NOT_FOUND');
        incident.resourceIds = incident.resourceIds.filter((id) => String(id) !== String(resource._id));
        await incident.save({ session });
        if (String(resource.assignedIncidentId) === String(incident._id)) {
            resource.status = 'available';
            resource.assignedIncidentId = undefined;
            await resource.save({ session });
        }
    });
    await session.endSession();
    res.json({ success: true, data: serializeIncident(incident), message: 'Resource deallocated' });
});
