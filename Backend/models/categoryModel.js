import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      maxlength: 32,
      trim: true,
      lowercase: false,
    },
    color: {
      type: String,
      required: true,
      default: "#1976d2" // Azul default
    }
  },
  { timestamps: true }
);

categorySchema.index({ uid: 1, name: 1 }, { unique: true });

export default mongoose.model("Category", categorySchema);
