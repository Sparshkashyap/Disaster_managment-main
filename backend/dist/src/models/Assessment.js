import { Schema, model } from 'mongoose';
const assessmentSchema = new Schema({
    incidentId: { type: Schema.Types.ObjectId, ref: 'Incident', required: true, index: true },
    affectedAreaKm2: { type: Number, required: true },
    populationAtRisk: { type: Number, required: true },
    expectedSeverity: { type: String, enum: ['critical', 'high', 'medium', 'low'], required: true },
    infrastructureDamage: { type: String, enum: ['minimal', 'moderate', 'severe', 'catastrophic'], required: true },
    recommendedActions: { type: [String], default: [] },
    evacuationZones: { type: [String], default: [] },
    generatedAt: { type: Date, required: true, default: Date.now },
    method: String,
    modelVersion: String,
    uncertainty: String,
    limitations: String,
    disclaimer: String,
}, { timestamps: true });
export const AssessmentModel = model('Assessment', assessmentSchema);
