// models/shareModel.js
import mongoose from 'mongoose';

const shareSchema = new mongoose.Schema({
  user: { type: String, required: true, index: true }, // uid
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
  achievementIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],
  streak: { type: Number, required: true },
  streakBest: { type: Number, required: true },
  snapshotUrl: { type: String }, // si generas una imagen real
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true }
}, {
  timestamps: true
});

export default mongoose.model('Share', shareSchema);
