import { Schema, model } from 'mongoose';
const alertSchema = new Schema({
    title: { type: String, required: true },
    level: { type: String, enum: ['watch', 'alert', 'warning'], required: true },
    area: { type: String, required: true },
    description: { type: String, required: true },
    issuedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
    location: {
        type: { type: String, enum: ['Point'] },
        coordinates: { type: [Number] },
    },
    radiusKm: Number,
}, { timestamps: true });
alertSchema.index({ location: '2dsphere' });
export const AlertModel = model('Alert', alertSchema);
