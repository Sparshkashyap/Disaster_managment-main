import { Schema, model } from 'mongoose';

const geoSchema = new Schema({
  type: { type: String, enum: ['Point'], required: true },
  coordinates: { type: [Number], required: true },
}, { _id: false });

const alertSchema = new Schema({
  title: { type: String, required: true },
  level: { type: String, enum: ['watch','alert','warning'], required: true },
  area: { type: String, required: true },
  description: { type: String, required: true },
  issuedAt: { type: Date, required: true, default: Date.now },
  expiresAt: { type: Date, required: true },
  location: { type: geoSchema, default: undefined },
  radiusKm: Number,
}, { timestamps: true });

alertSchema.index({ location: '2dsphere' }, { sparse: true });
export const AlertModel = model('Alert', alertSchema);
