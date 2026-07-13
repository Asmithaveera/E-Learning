import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  imageUrl: { type: String },
  price: { type: Number, required: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  instructor: { type: String },
  category: { type: String },
  duration: { type: String }, // e.g., "10 hours"
  lessons: [
    {
      title: String,
      content: String
    }
  ],
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
