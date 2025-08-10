// models/achievementModel.js
import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  user: { type: String, required: true, index: true },
  type: { type: String, required: true }, // Ej: 'semana-perfecta'
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit' }, // Opcional: para logros por hábito
}, {
  timestamps: true
});

achievementSchema.index({ user: 1, type: 1 }, { unique: true }); // Un logro de cada tipo por usuario

export default mongoose.model('Achievement', achievementSchema);
