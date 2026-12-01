import { Schema, model } from 'mongoose';

const activitySchema = new Schema({
  type: { type: String, enum: ['incident','assignment','status','resource','user'], required: true },
  message: { type: String, required: true },
  at: { type: Date, required: true, default: Date.now },
}, { timestamps: true });
activitySchema.index({ at: -1 });
export const ActivityModel = model('Activity', activitySchema);
