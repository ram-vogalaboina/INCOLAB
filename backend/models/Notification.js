import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientId: { type: String, required: true, index: true },
  actorId: { type: String, default: '' },
  actorName: { type: String, default: 'Incolab' },
  type: { type: String, required: true, maxlength: 60 },
  title: { type: String, required: true, maxlength: 120 },
  body: { type: String, required: true, maxlength: 300 },
  tab: { type: String, default: 'Overview', maxlength: 40 },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ recipientId:  1, createdAt: -1 });

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
