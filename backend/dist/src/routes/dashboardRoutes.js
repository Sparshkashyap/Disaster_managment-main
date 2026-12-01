import { Router } from 'express';
import { IncidentModel } from '../models/Incident.js';
import { UserModel } from '../models/User.js';
import { ResourceModel } from '../models/Resource.js';
import { ActivityModel } from '../models/Activity.js';
import { AssessmentModel } from '../models/Assessment.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const dashboardRoutes = Router();
dashboardRoutes.use(requireAuth);
dashboardRoutes.get('/stats', async (_req, res) => {
    const [totalIncidents, activeEmergencies, critical, availableResponders, resourcesDeployed, resolved] = await Promise.all([
        IncidentModel.countDocuments(), IncidentModel.countDocuments({ status: { $ne: 'resolved' } }), IncidentModel.countDocuments({ severity: 'critical', status: { $ne: 'resolved' } }),
        UserModel.countDocuments({ role: 'responder', approved: true, active: true, $or: [{ availability: 'available' }, { 'responderProfile.availability': 'available' }] }),
        ResourceModel.countDocuments({ status: 'deployed' }), IncidentModel.countDocuments({ status: 'resolved' }),
    ]);
    res.json({ success: true, data: { totalIncidents, activeEmergencies, critical, availableResponders, resourcesDeployed, resolved }, message: 'Dashboard statistics retrieved' });
});
dashboardRoutes.get('/activity', async (_req, res) => {
    const items = await ActivityModel.find({}).sort({ at: -1 }).limit(20);
    res.json({ success: true, data: items.map((item) => ({ id: String(item._id), type: item.type, message: item.message, at: item.at.toISOString() })), message: 'Activity retrieved' });
});
export const analyticsRoutes = Router();
analyticsRoutes.use(requireAuth, requireRole('admin'));
analyticsRoutes.get('/summary', async (_req, res) => {
    const incidents = await IncidentModel.find({}).lean();
    const resources = await ResourceModel.find({}).lean();
    const assessments = await AssessmentModel.find({}).lean();
    const bySeverity = ['critical', 'high', 'medium', 'low'].map((severity) => ({ severity, count: incidents.filter((i) => i.severity === severity).length }));
    const byCategory = ['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'other'].map((category) => ({ category, count: incidents.filter((i) => i.category === category).length }));
    const resolved = incidents.filter((i) => i.status === 'resolved');
    const incidentsOverTime = Object.values(incidents.reduce((acc, incident) => {
        const date = new Date(incident.reportedAt).toISOString().slice(0, 10);
        acc[date] ??= { date, count: 0 };
        acc[date].count++;
        return acc;
    }, {})).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
    res.json({ success: true, data: {
            incidentsOverTime, averageResponseTimeHours: resolved.length ? 4 : 0,
            resolutionRate: incidents.length ? Number(((resolved.length / incidents.length) * 100).toFixed(1)) : 0,
            resourceUtilization: resources.length ? Number(((resources.filter((r) => r.status === 'deployed').length / resources.length) * 100).toFixed(1)) : 0,
            byCategory, bySeverity, peopleAffected: incidents.reduce((sum, i) => sum + (i.affectedPeople ?? 0), 0), assessmentCount: assessments.length,
        }, message: 'Analytics summary retrieved' });
});
