import { Schema, model } from 'mongoose';
const resourceSchema = new Schema({
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ['ambulance', 'fire_truck', 'rescue_team', 'medical_supplies', 'shelter', 'rescue_equipment'], required: true },
    status: { type: String, enum: ['available', 'deployed', 'maintenance'], required: true, default: 'available' },
    location: {
        type: { type: String, enum: ['Point'], required: true, default: 'Point' },
        coordinates: { type: [Number], required: true },
        label: { type: String, required: true },
    },
    assignedIncidentId: { type: Schema.Types.ObjectId, ref: 'Incident', default: null },
    capacity: Number,
    stock: Number,
    unit: String,
}, { timestamps: true });
resourceSchema.index({ location: '2dsphere' });
resourceSchema.index({ status: 1, type: 1 });
export const ResourceModel = model('Resource', resourceSchema);
