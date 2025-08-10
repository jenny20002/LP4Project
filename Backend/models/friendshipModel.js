import mongoose from "mongoose";

const friendshipSchema = new mongoose.Schema(
  {
    requester: { type: String, required: true }, // uid de quien envía
    recipient: { type: String, required: true }, // uid de quien recibe
    status: { type: String, enum: ["pending", "accepted"], default: "pending" },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

friendshipSchema.index({ requester: 1, recipient: 1 }, { unique: true });

export default mongoose.model("Friendship", friendshipSchema);
