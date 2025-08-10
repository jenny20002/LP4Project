import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now },
  favorite: { type: Boolean, default: false },
  converted: { type: Boolean, default: false }, // se convirtió en hábito
  badge: { type: String, default: null } //Nuevo campo para HU-15
}, { timestamps: true });

suggestionSchema.index({ user: 1, date: 1 });

export default mongoose.model('Suggestion', suggestionSchema);
