/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { IncidentModel } from '../models/Incident.js';
import { AssessmentModel } from '../models/Assessment.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { AppError } from '../utils/errors.js';
export const assessmentRoutes = Router();
assessmentRoutes.use(requireAuth, requireRole('admin'));
assessmentRoutes.post('/', async (req, res) => {
    const { incidentId } = z.object({ incidentId: z.string().min(1) }).parse(req.body);
    const incident = await IncidentModel.findById(incidentId);
    if (!incident)
        throw new AppError(404, 'Incident not found', 'NOT_FOUND');
    let prediction;
    try {
        const response = await fetch(`${env.AI_SERVICE_URL}/predict`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ incidentId: String(incident._id), severity: incident.severity, category: incident.category, affectedPeople: incident.affectedPeople, rainfall: 0, windSpeed: 0 }) });
        if (!response.ok)
            throw new Error(`AI service returned ${response.status}`);
        prediction = await response.json();
    }
    catch {
        throw new AppError(503, 'AI assessment service is unavailable; no simulated result was substituted', 'AI_SERVICE_UNAVAILABLE');
    }
    const assessment = await AssessmentModel.create({
        incidentId: incident._id,
        affectedAreaKm2: prediction.affectedAreaKm2,
        populationAtRisk: prediction.populationAtRisk,
        expectedSeverity: prediction.expectedSeverity ?? incident.severity,
        infrastructureDamage: prediction.infrastructureDamage,
        recommendedActions: prediction.recommendedActions ?? [],
        evacuationZones: prediction.evacuationZones ?? [],
        generatedAt: new Date(), method: prediction.method, modelVersion: prediction.modelVersion,
        uncertainty: prediction.uncertainty, limitations: prediction.limitations,
        disclaimer: prediction.disclaimer,
    });
    res.status(201).json({ success: true, data: { id: String(assessment._id), incidentId: String(incident._id), affectedAreaKm2: assessment.affectedAreaKm2, populationAtRisk: assessment.populationAtRisk, expectedSeverity: assessment.expectedSeverity, infrastructureDamage: assessment.infrastructureDamage, recommendedActions: assessment.recommendedActions, evacuationZones: assessment.evacuationZones, generatedAt: assessment.generatedAt.toISOString(), method: assessment.method, modelVersion: assessment.modelVersion, uncertainty: assessment.uncertainty, limitations: assessment.limitations, disclaimer: assessment.disclaimer }, message: 'Impact assessment generated' });
});
assessmentRoutes.get('/', async (req, res) => {
    const incidentId = z.string().optional().parse(req.query.incidentId);
    const filter = incidentId ? { incidentId } : {};
    const items = await AssessmentModel.find(filter).sort({ generatedAt: -1 }).limit(100);
    res.json({ success: true, data: items.map((assessment) => ({ id: String(assessment._id), incidentId: String(assessment.incidentId), affectedAreaKm2: assessment.affectedAreaKm2, populationAtRisk: assessment.populationAtRisk, expectedSeverity: assessment.expectedSeverity, infrastructureDamage: assessment.infrastructureDamage, recommendedActions: assessment.recommendedActions, evacuationZones: assessment.evacuationZones, generatedAt: assessment.generatedAt.toISOString(), method: assessment.method, modelVersion: assessment.modelVersion, uncertainty: assessment.uncertainty, limitations: assessment.limitations, disclaimer: assessment.disclaimer })), message: 'Assessments retrieved' });
});
