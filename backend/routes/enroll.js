import express from "express";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Input validation middleware
const validateProgressUpdate = (req, res, next) => {
  const { progress, badge } = req.body;
  if (progress !== undefined && (typeof progress !== 'number' || progress < 0 || progress > 100)) {
    return res.status(400).json({ message: "Progress must be a number between 0 and 100" });
  }
  if (badge && typeof badge !== 'string') {
    return res.status(400).json({ message: "Badge must be a string" });
  }
  next();
};

const validateLessonCompletion = (req, res, next) => {
  const { lessonIndex } = req.body;
  if (typeof lessonIndex !== 'number' || lessonIndex < 0) {
    return res.status(400).json({ message: "Lesson index must be a non-negative number" });
  }
  next();
};

// Enroll in course
router.post("/:courseId", verifyToken, async (req, res) => {
  try {
    // Check if course exists
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const exists = await Enrollment.findOne({ student: req.user.id, course: req.params.courseId });
    if (exists) return res.status(400).json({ message: "Already enrolled in this course" });

    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: req.params.courseId
    });
    res.status(201).json(enrollment);
  } catch (err) {
    console.error("Error enrolling in course:", err);
    res.status(500).json({ message: "Failed to enroll in course" });
  }
});

// Get student enrollments & progress
router.get("/", verifyToken, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id }).populate("course");
    // Filter out enrollments where course is null (course deleted)
    const validEnrollments = enrollments.filter(e => e.course !== null);
    res.json(validEnrollments);
  } catch (err) {
    console.error("Error fetching enrollments:", err);
    res.status(500).json({ message: "Failed to fetch enrollments" });
  }
});

// Update progress & award badge
router.put("/progress/:enrollId", verifyToken, validateProgressUpdate, async (req, res) => {
  try {
    const { progress, badge } = req.body;
    const enrollment = await Enrollment.findById(req.params.enrollId);
    if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

    // Check if enrollment belongs to the user
    if (enrollment.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized access to enrollment" });
    }

    if (progress !== undefined) enrollment.progress = progress;
    if (badge && !enrollment.badges.includes(badge)) enrollment.badges.push(badge);

    await enrollment.save();
    res.json(enrollment);
  } catch (err) {
    console.error("Error updating progress:", err);
    res.status(500).json({ message: "Failed to update progress" });
  }
});

// Mark lesson as completed
router.post("/lesson/:enrollId", verifyToken, validateLessonCompletion, async (req, res) => {
  try {
    const { lessonIndex } = req.body;
    const enrollment = await Enrollment.findById(req.params.enrollId).populate('course');
    if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

    // Check if enrollment belongs to the user
    if (enrollment.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized access to enrollment" });
    }

    // Check if lesson index is valid
    if (lessonIndex >= enrollment.course.lessons.length) {
      return res.status(400).json({ message: "Invalid lesson index" });
    }

    // Add lesson to completed if not already
    if (!enrollment.completedLessons.includes(lessonIndex)) {
      enrollment.completedLessons.push(lessonIndex);
    }

    // Check if all lessons are completed
    if (enrollment.completedLessons.length === enrollment.course.lessons.length) {
      enrollment.workflowStep = 'lessons_completed';
    }

    await enrollment.save();
    res.json(enrollment);
  } catch (err) {
    console.error("Error marking lesson complete:", err);
    res.status(500).json({ message: "Failed to mark lesson complete" });
  }
});

export default router;
