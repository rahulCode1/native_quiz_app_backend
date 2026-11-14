const { body, param } = require("express-validator");

// CREATE MANY EXAM VALIDATOR
const createManyExamsValidator = [
  body("*.name")
    .trim()
    .notEmpty()
    .withMessage("Exam name required")
    .isLength({ min: 2 })
    .withMessage("Exam name must be at least 3 characters long"),
  body("*.year")
    .notEmpty()
    .withMessage("Exam year is required")
    .isInt({ min: 2000, max: 2100 })
    .withMessage("Please enter a valid exam year")
    .toInt(),
];
// CREATE EXAM VALIDATOR
const createExamValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Exam name is required")
    .isLength({ min: 3 })
    .withMessage("Exam name must be at least 3 characters long"),

  body("year")
    .notEmpty()
    .withMessage("Exam year is required")
    .isInt({ min: 2000, max: 2100 })
    .withMessage("Please enter a valid exam year")
    .toInt(),
];

// UPDATE EXAM VALIDATOR
const updateExamValidator = [
  param("examId").isMongoId().withMessage("Invalid exam ID"),

  ...createExamValidator,
];

// EXAM ID VALIDATOR
const examIdValidator = [
  param("examId").isMongoId().withMessage("Invalid exam ID"),
];

module.exports = {
  createManyExamsValidator,
  createExamValidator,
  updateExamValidator,
  examIdValidator,
};
