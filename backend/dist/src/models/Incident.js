import { Schema, model } from 'mongoose';
const statusUpdateSchema = new Schema({
    id: { type: String, required: true },
    status: { type: String, enum: ['reported', 'verified', 'assigned', 'en_route', 'on_site', 'resolved'], required: true },
    note: { type: String, required: true, maxlength: 500 },
    at: { type: Date, required: true },
    by: { type: String, required: true },
}, { _id: false });
const incidentSchema = new Schema({
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, enum: ['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'other'], required: true },
    severity: { type: String, enum: ['critical', 'high', 'medium', 'low'], required: true },
    status: { type: String, enum: ['reported', 'verified', 'assigned', 'en_route', 'on_site', 'resolved'], required: true, default: 'reported' },
    location: {
        type: { type: String, enum: ['Point'], required: true, default: 'Point' },
        coordinates: { type: [Number], required: true, validate: [(v) => v.length === 2, 'coordinates must be [lng, lat]'] },
        label: { type: String, required: true, trim: true, maxlength: 200 },
    },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reportedByName: { type: String, required: true },
    reportedAt: { type: Date, required: true, default: Date.now },
    images: { type: [{
                id: String, name: String, url: String, size: Number, type: String,
            }], default: [] },
    assignedResponderId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resourceIds: { type: [{ type: Schema.Types.ObjectId, ref: 'Resource' }], default: [] },
    statusHistory: { type: [statusUpdateSchema], default: [] },
    affectedPeople: { type: Number, min: 0 },
}, { timestamps: true });
incidentSchema.index({ location: '2dsphere' });
incidentSchema.index({ status: 1, severity: 1, reportedAt: -1 });
incidentSchema.index({ title: 'text', code: 'text', description: 'text', 'location.label': 'text' });
export const IncidentModel = model('Incident', incidentSchema);
