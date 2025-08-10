import mongoose from "mongoose";

const moodNoteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    note: { type: String, maxlength: 200, required: true },
    emoji: { type: String, required: true },
    date: { type: Date, default: Date.now, required: true },
    sentiment: { type: String, enum: ['pos', 'neu', 'neg'], required: false }, // <--- Campo nuevo de sentimiento
  },
  { timestamps: true }
);

moodNoteSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("MoodNote", moodNoteSchema);
