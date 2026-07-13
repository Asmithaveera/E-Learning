import express from "express";
import Course from "../models/Course.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// Input validation middleware
const validateCourse = (req, res, next) => {
  const { title, description, imageUrl, price, instructor, category, duration, lessons } = req.body;
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ message: "Title is required and must be a non-empty string" });
  }
  if (description && typeof description !== 'string') {
    return res.status(400).json({ message: "Description must be a string" });
  }
  if (imageUrl && typeof imageUrl !== 'string') {
    return res.status(400).json({ message: "Image URL must be a string" });
  }
  if (price !== undefined && (typeof price !== 'number' || price < 0)) {
    return res.status(400).json({ message: "Price must be a non-negative number" });
  }
  if (instructor && typeof instructor !== 'string') {
    return res.status(400).json({ message: "Instructor must be a string" });
  }
  if (category && typeof category !== 'string') {
    return res.status(400).json({ message: "Category must be a string" });
  }
  if (duration && typeof duration !== 'string') {
    return res.status(400).json({ message: "Duration must be a string" });
  }
  if (lessons && !Array.isArray(lessons)) {
    return res.status(400).json({ message: "Lessons must be an array" });
  }
  if (lessons) {
    for (let lesson of lessons) {
      if (!lesson.title || typeof lesson.title !== 'string' || lesson.title.trim().length === 0) {
        return res.status(400).json({ message: "Each lesson must have a non-empty title" });
      }
      if (!lesson.content || typeof lesson.content !== 'string' || lesson.content.trim().length === 0) {
        return res.status(400).json({ message: "Each lesson must have non-empty content" });
      }
    }
  }
  next();
};

// Create a new course
router.post("/", verifyToken, isAdmin, validateCourse, async (req, res) => {
  try {
    const course = await Course.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(course);
  } catch (err) {
    console.error("Error creating course:", err);
    res.status(500).json({ message: "Failed to create course" });
  }
});

// Get all courses
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    console.error("Error fetching courses:", err);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
});

// Get a single course by ID
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    console.error("Error fetching course:", err);
    res.status(500).json({ message: "Failed to fetch course" });
  }
});

// Update course
router.put("/:id", verifyToken, isAdmin, validateCourse, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    console.error("Error updating course:", err);
    res.status(500).json({ message: "Failed to update course" });
  }
});

// Delete course
router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    console.error("Error deleting course:", err);
    res.status(500).json({ message: "Failed to delete course" });
  }
});

// Get lessons for a course
router.get("/:id/lessons", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course.lessons);
  } catch (err) {
    console.error("Error fetching lessons:", err);
    res.status(500).json({ message: "Failed to fetch lessons" });
  }
});

// Add a lesson to a course
router.post("/:id/lessons", verifyToken, isAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    course.lessons.push(req.body);
    await course.save();
    res.status(201).json(course.lessons[course.lessons.length - 1]);
  } catch (err) {
    console.error("Error adding lesson:", err);
    res.status(500).json({ message: "Failed to add lesson" });
  }
});

// Update a lesson
router.put("/:id/lessons/:lessonId", verifyToken, isAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    Object.assign(lesson, req.body);
    await course.save();
    res.json(lesson);
  } catch (err) {
    console.error("Error updating lesson:", err);
    res.status(500).json({ message: "Failed to update lesson" });
  }
});

// Delete a lesson
router.delete("/:id/lessons/:lessonId", verifyToken, isAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    course.lessons.pull(req.params.lessonId);
    await course.save();
    res.json({ message: "Lesson deleted successfully" });
  } catch (err) {
    console.error("Error deleting lesson:", err);
    res.status(500).json({ message: "Failed to delete lesson" });
  }
});

export default router;
