import express from "express";
import Feedback from "../models/Feedback.js";
import Enrollment from "../models/Enrollment.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Input validation middleware
const validateFeedback = (req, res, next) => {
  const { rating, comment } = req.body;
  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
  }
  if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
    return res.status(400).json({ message: "Comment is required and must be a non-empty string" });
  }
  next();
};

// Get feedback for a course
router.get("/course/:courseId", async (req, res) => {
  try {
    const feedback = await Feedback.find({ course: req.params.courseId }).populate("user", "name");
    res.json(feedback);
  } catch (err) {
    console.error("Error fetching feedback:", err);
    res.status(500).json({ message: "Failed to fetch feedback" });
  }
});

// Add feedback for a course (students only)
router.post("/:courseId", verifyToken, validateFeedback, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    // Find enrollment for this course and user
    const enrollment = await Enrollment.findOne({ course: req.params.courseId, student: req.user.id });
    if (!enrollment) return res.status(404).json({ message: "You are not enrolled in this course" });

    // Check workflow: must have passed the quiz
    if (enrollment.workflowStep !== 'quiz_passed') {
      return res.status(403).json({ message: "You must pass the quiz before submitting feedback" });
    }

    // Check if user already gave feedback for this course
    const existing = await Feedback.findOne({ course: req.params.courseId, user: req.user.id });
    if (existing) return res.status(400).json({ message: "You have already submitted feedback for this course" });

    const feedback = await Feedback.create({
      course: req.params.courseId,
      user: req.user.id,
      rating,
      comment
    });

    // Update workflow step (badge already awarded in quiz)
    enrollment.workflowStep = 'completed';

    await enrollment.save();
    res.status(201).json({ feedback, enrollment });
  } catch (err) {
    console.error("Error adding feedback:", err);
    res.status(500).json({ message: "Failed to add feedback" });
  }
});

// Get all feedback (admin only)
router.get("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const feedback = await Feedback.find().populate("course", "title").populate("user", "name email");
    res.json(feedback);
  } catch (err) {
    console.error("Error fetching all feedback:", err);
    res.status(500).json({ message: "Failed to fetch feedback" });
  }
});

// Delete feedback (admin only)
router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });
    res.json({ message: "Feedback deleted successfully" });
  } catch (err) {
    console.error("Error deleting feedback:", err);
    res.status(500).json({ message: "Failed to delete feedback" });
  }
});

export default router;
