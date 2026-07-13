import express from "express";
import Quiz from "../models/Quiz.js";
import Enrollment from "../models/Enrollment.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Input validation middleware
const validateQuiz = (req, res, next) => {
  const { title, course, questions } = req.body;
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ message: "Title is required and must be a non-empty string" });
  }
  if (!course || typeof course !== 'string') {
    return res.status(400).json({ message: "Course ID is required" });
  }
  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ message: "Questions must be a non-empty array" });
  }
  for (let q of questions) {
    if (!q.question || !Array.isArray(q.options) || q.options.length < 2 || typeof q.correctIndex !== 'number') {
      return res.status(400).json({ message: "Each question must have a question text, at least 2 options, and a correct index" });
    }
  }
  next();
};
const validateSubmitQuiz = (req, res, next) => {
  const { answers } = req.body;
  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: "Answers must be an array" });
  }
  if (answers.length === 0) {
    return res.status(400).json({ message: "Answers array cannot be empty" });
  }
  next();
};

// Create quiz (admin only)
router.post("/", verifyToken, isAdmin, validateQuiz, async (req, res) => {
  try {
    const { title, course, questions } = req.body;
    const quiz = await Quiz.create({ title, course, questions });
    res.status(201).json(quiz);
  } catch (err) {
    console.error("Error creating quiz:", err);
    res.status(500).json({ message: "Failed to create quiz" });
  }
});

// Get quizzes for a course
router.get("/course/:courseId", verifyToken, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId });
    res.json(quizzes);
  } catch (err) {
    console.error("Error fetching quizzes:", err);
    res.status(500).json({ message: "Failed to fetch quizzes" });
  }
});

// Submit quiz answers
router.post("/submit/:enrollId/:quizId", verifyToken, validateSubmitQuiz, async (req, res) => {
  try {
    const { answers } = req.body; // array of selected indices
    const enrollment = await Enrollment.findById(req.params.enrollId).populate('course');
    if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

    // Check if enrollment belongs to the user
    if (enrollment.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized access to enrollment" });
    }

    // Check workflow: must have completed all lessons
    if (enrollment.workflowStep !== 'lessons_completed') {
      return res.status(403).json({ message: "You must complete all lessons before taking the quiz" });
    }

    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    // Validate answers length
    if (answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: "Number of answers doesn't match number of questions" });
    }

    // Grade quiz
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (q.correctIndex === answers[i]) score++;
    });
    const percent = Math.round((score / quiz.questions.length) * 100);

    // Update enrollment
    enrollment.quizResults.push({ quizTitle: quiz.title, score: percent, date: new Date() });

    // Update workflow step based on score
    if (percent >= 70) { // Passing score
      enrollment.workflowStep = 'quiz_passed';
      if (!enrollment.badges.includes("Course Completed")) {
        enrollment.badges.push("Course Completed");
      }
    }

    // Update overall progress
    enrollment.progress = Math.max(enrollment.progress, percent);

    await enrollment.save();
    res.json({ score: percent, passed: percent >= 70, workflowStep: enrollment.workflowStep, badgeAwarded: percent >= 70 });
  } catch (err) {
    console.error("Error submitting quiz:", err);
    res.status(500).json({ message: "Failed to submit quiz" });
  }
});

export default router;
