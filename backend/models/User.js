import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student","admin"], default: "student" },
  badges: [{ type: String }],
  progress: { type: Object, default: {} }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
