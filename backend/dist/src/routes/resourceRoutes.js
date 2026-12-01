import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { ResourceModel } from '../models/Resource.js';
import { IncidentModel } from '../models/Incident.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';
/* eslint-disable @typescript-eslint/no-explicit-any */
export const resourceRoutes = Router();
resourceRoutes.use(requireAuth);
function serialize(resource) {
    return {
        id: String(resource._id), name: resource.name, type: resource.type, status: resource.status,
        location: { lat: resource.location.coordinates[1], lng: resource.location.coordinates[0], label: resource.location.label },
        assignedIncidentId: resource.assignedIncidentId ? String(resource.assignedIncidentId) : undefined,
        capacity: resource.capacity, stock: resource.stock, unit: resource.unit,
    };
}
resourceRoutes.get('/', async (req, res) => {
    const search = z.string().trim().max(100).optional().parse(req.query.search);
    const filter = {};
    if (search) {
        const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(safe, 'i');
        filter.$or = [{ name: re }, { 'location.label': re }];
    }
    if (req.query.type)
        filter.type = z.enum(['ambulance', 'fire_truck', 'rescue_team', 'medical_supplies', 'shelter', 'rescue_equipment']).parse(req.query.type);
    if (req.query.status)
        filter.status = z.enum(['available', 'deployed', 'maintenance']).parse(req.query.status);
    const resources = await ResourceModel.find(filter).sort({ name: 1 });
    res.json({ success: true, data: resources.map(serialize), message: 'Resources retrieved' });
});
const bodySchema = z.object({
    name: z.string().trim().min(2).max(120), type: z.enum(['ambulance', 'fire_truck', 'rescue_team', 'medical_supplies', 'shelter', 'rescue_equipment']),
    status: z.enum(['available', 'deployed', 'maintenance']).optional(), location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), label: z.string().trim().min(1).max(200) }),
    capacity: z.number().int().nonnegative().optional(), stock: z.number().int().nonnegative().optional(), unit: z.string().max(30).optional(),
});
resourceRoutes.post('/', requireRole('admin'), async (req, res) => {
    const body = bodySchema.parse(req.body);
    const resource = await ResourceModel.create({ name: body.name, type: body.type, status: body.status ?? 'available', location: { type: 'Point', coordinates: [body.location.lng, body.location.lat], label: body.location.label }, capacity: body.capacity, stock: body.stock, unit: body.unit });
    res.status(201).json({ success: true, data: serialize(resource), message: 'Resource created' });
});
resourceRoutes.put('/:id', requireRole('admin'), async (req, res) => {
    const body = bodySchema.partial({ status: true }).parse(req.body);
    const resource = await ResourceModel.findById(req.params.id);
    if (!resource)
        throw new AppError(404, 'Resource not found', 'NOT_FOUND');
    if (body.name)
        resource.name = body.name;
    if (body.type)
        resource.type = body.type;
    if (body.status)
        resource.status = body.status;
    if (body.location)
        resource.location = { type: 'Point', coordinates: [body.location.lng, body.location.lat], label: body.location.label };
    if (body.capacity !== undefined)
        resource.capacity = body.capacity;
    if (body.stock !== undefined)
        resource.stock = body.stock;
    if (body.unit !== undefined)
        resource.unit = body.unit;
    await resource.save();
    res.json({ success: true, data: serialize(resource), message: 'Resource updated' });
});
resourceRoutes.delete('/:id', requireRole('admin'), async (req, res) => {
    const resource = await ResourceModel.findById(req.params.id);
    if (!resource)
        throw new AppError(404, 'Resource not found', 'NOT_FOUND');
    if (resource.status === 'deployed')
        throw new AppError(409, 'Deployed resources cannot be deleted', 'RESOURCE_DEPLOYED');
    await resource.deleteOne();
    res.json({ success: true, data: null, message: 'Resource deleted' });
});
resourceRoutes.post('/:id/deploy', requireRole('admin'), async (req, res) => {
    const { incidentId } = z.object({ incidentId: z.string().min(1) }).parse(req.body);
    const session = await mongoose.startSession();
    let resource;
    await session.withTransaction(async () => {
        resource = await ResourceModel.findById(req.params.id).session(session);
        if (!resource)
            throw new AppError(404, 'Resource not found', 'NOT_FOUND');
        const incident = await IncidentModel.findById(incidentId).session(session);
        if (!incident)
            throw new AppError(404, 'Incident not found', 'NOT_FOUND');
        if (resource.status === 'deployed' && String(resource.assignedIncidentId) === incidentId) {
            if (!incident.resourceIds.some((id) => String(id) === String(resource._id))) {
                incident.resourceIds.push(resource._id);
                await incident.save({ session });
            }
            return;
        }
        if (resource.status !== 'available')
            throw new AppError(409, 'Resource is not available', 'RESOURCE_CONFLICT');
        if (!incident.resourceIds.some((id) => String(id) === String(resource._id))) {
            incident.resourceIds.push(resource._id);
            await incident.save({ session });
        }
        resource.status = 'deployed';
        resource.assignedIncidentId = incident._id;
        await resource.save({ session });
    });
    await session.endSession();
    res.json({ success: true, data: serialize(resource), message: 'Resource deployed' });
});
resourceRoutes.post('/:id/recall', requireRole('admin'), async (req, res) => {
    const session = await mongoose.startSession();
    let resource;
    await session.withTransaction(async () => {
        resource = await ResourceModel.findById(req.params.id).session(session);
        if (!resource)
            throw new AppError(404, 'Resource not found', 'NOT_FOUND');
        if (resource.assignedIncidentId)
            await IncidentModel.updateOne({ _id: resource.assignedIncidentId }, { $pull: { resourceIds: resource._id } }, { session });
        resource.status = 'available';
        resource.assignedIncidentId = undefined;
        await resource.save({ session });
    });
    await session.endSession();
    res.json({ success: true, data: serialize(resource), message: 'Resource recalled' });
});
resourceRoutes.post('/:id/maintenance', requireRole('admin'), async (req, res) => {
    const resource = await ResourceModel.findById(req.params.id);
    if (!resource)
        throw new AppError(404, 'Resource not found', 'NOT_FOUND');
    if (resource.status === 'deployed')
        throw new AppError(409, 'Recall a deployed resource before maintenance', 'RESOURCE_DEPLOYED');
    resource.status = 'maintenance';
    resource.assignedIncidentId = undefined;
    await resource.save();
    res.json({ success: true, data: serialize(resource), message: 'Resource moved to maintenance' });
});
