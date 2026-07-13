import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  progress: { type: Number, default: 0 }, // 0-100 %
  completedLessons: [{ type: Number }], // array of lesson indices that are completed
  badges: [{ type: String }],
  quizResults: [{
    quizTitle: String,
    score: Number,
    date: Date
  }],
  workflowStep: { type: String, enum: ['enrolled', 'lessons_completed', 'quiz_passed', 'feedback_given', 'completed'], default: 'enrolled' }
}, { timestamps: true });

export default mongoose.model("Enrollment", enrollmentSchema);
