import { Schema, model } from 'mongoose';

const counterSchema = new Schema({
  key: { type: String, required: true, unique: true },
  sequence: { type: Number, required: true, default: 0 },
}, { timestamps: true });
export const CounterModel = model('Counter', counterSchema);
