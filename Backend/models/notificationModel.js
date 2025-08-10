import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userUid: { type: String, required: true },
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' },
  message: { type: String, required: true },
  channel: { type: String, enum: ['email'], required: true },
  sentAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
