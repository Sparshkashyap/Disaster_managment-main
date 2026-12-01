import { Schema, model } from 'mongoose';

const uploadSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  key: { type: String, required: true, unique: true },
  fileName: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
}, { timestamps: true });
export const UploadModel = model('Upload', uploadSchema);
