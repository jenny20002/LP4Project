// models/numericCheckinModel.js
import mongoose from 'mongoose';

const numericCheckinSchema = new mongoose.Schema({
  habitId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Habit',
  },
  user: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  value: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  timestamps: true
});

// Único por usuario, hábito y día
numericCheckinSchema.index(
  { habitId: 1, user: 1, date: 1 },
  { unique: true }
);

export default mongoose.model('NumericCheckin', numericCheckinSchema);
