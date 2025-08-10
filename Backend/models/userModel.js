import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    lang: { 
      type: String, enum: ['es', 'en'], 
      default: 'es' },  // <-- NUEVO
      
    googleRefreshToken: {
      type: String,     
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
