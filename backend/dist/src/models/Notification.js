import { Schema, model } from 'mongoose';
const notificationSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'warning', 'critical', 'success'], required: true },
    read: { type: Boolean, default: false },
    at: { type: Date, required: true, default: Date.now },
    link: String,
}, { timestamps: true });
notificationSchema.index({ userId: 1, at: -1 });
export const NotificationModel = model('Notification', notificationSchema);
