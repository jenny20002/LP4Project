import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema({
  uid: { type: String, required: true, index: true },
  title: { type: String, required: true, maxlength: 50 },

  // Viejo (deja para compatibilidad)
  category: { type: String, default: "" },

  // Nuevo (mejor opción)
  categories: { type: [String], default: [] },

  frequency: { type: String, enum: ['Diario', 'Semanal'], required: true },
  reminderTime: Date,
  reminderChannel: {
    type: [String],
    enum: ['email', 'inapp'],
    default: []
  },
  reminderDays: {
    type: [String],
    enum: [
      'Monday', 'Tuesday', 'Wednesday',
      'Thursday', 'Friday', 'Saturday', 'Sunday'
    ],
    default: []
  },

  // ------ NUEVO (HU-19) ------
  goal: {
    type: Number,
    min: 1,
    default: null // Si null, no es cuantitativo
  },
  goalUnit: {
    type: String,
    maxlength: 20,
    default: ''
  }
}, {
  timestamps: true
});

habitSchema.index({ uid: 1, title: 1 });
habitSchema.index({ title: 'text', category: 'text' });

export default mongoose.model('Habit', habitSchema);
