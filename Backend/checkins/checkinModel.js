
import mongoose from 'mongoose';

const checkinSchema = new mongoose.Schema({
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
    required: true,
  }
}, {
  timestamps: true
});

checkinSchema.index({ habitId: 1, date: 1 }, { unique: true });

const Checkin = mongoose.model('Checkin', checkinSchema);

export default Checkin;
