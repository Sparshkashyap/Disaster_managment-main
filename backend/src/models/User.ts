import { Schema, model, type InferSchemaType } from 'mongoose';

const responderProfileSchema = new Schema({
  agency: { type: String, default: '' },
  specialization: { type: String, default: '' },
  availability: { type: String, enum: ['available', 'busy', 'off_duty'], default: 'off_duty' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
    label: { type: String, default: '' },
  },
  currentIncidentId: { type: Schema.Types.ObjectId, ref: 'Incident', default: null },
  rating: { type: Number, min: 0, max: 5, default: 0 },
}, { _id: false });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['citizen', 'responder', 'admin'], required: true },
  phone: { type: String, trim: true },
  avatarUrl: String,
  active: { type: Boolean, default: true },
  approved: { type: Boolean, default: true },
  agency: String,
  specialization: String,
  availability: { type: String, enum: ['available', 'busy', 'off_duty'] },
  locationLabel: String,
  responderProfile: { type: responderProfileSchema, default: undefined },
}, { timestamps: true });

userSchema.index({ role: 1, active: 1 });
export type UserDocument = InferSchemaType<typeof userSchema> & { _id: unknown };
export const UserModel = model('User', userSchema);
