const express = require("express");
const router = express.Router();

const {
  createManyExams,
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
} = require("../controller/examController.js");
const {
  createManyExamsValidator,
  createExamValidator,
  examIdValidator,
  updateExamValidator,
} = require("../middleware/validator/exam_validator.js");

// Create many exams
router.post("/many", createManyExamsValidator, createManyExams);

// Create exam
router.post("/", createExamValidator, createExam);

// Get all exams
router.get("/", getExams);

// Get exam by ID
router.get("/:examId", examIdValidator, getExamById);

// Update exam
router.patch("/:examId", updateExamValidator, updateExam);

// Delete exam
router.delete("/:examId", examIdValidator, deleteExam);

module.exports = router;
