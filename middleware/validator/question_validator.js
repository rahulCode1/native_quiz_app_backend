const { body, param } = require("express-validator");

// CREATE QUESTION VALIDATOR
const createQuestionValidator = [
  body("question")
    .trim()
    .notEmpty()
    .withMessage("Question is required")
    .isLength({ min: 5 })
    .withMessage("Question must be at least 5 characters long"),

  body("options")
    .isArray({ min: 2 })
    .withMessage("Question must have at least 2 options"),

  body("options.*.text")
    .trim()
    .notEmpty()
    .withMessage("Option text is required"),

  body("options.*.isCorrect")
    .optional()
    .isBoolean()
    .withMessage("isCorrect must be a boolean"),

  body("explanation")
    .optional()
    .isString()
    .withMessage("Explanation must be a string")
    .trim(),

  body("subject")
    .notEmpty()
    .withMessage("Subject is required")
    .isMongoId()
    .withMessage("Invalid subject ID"),

  body("topic").trim().notEmpty().withMessage("Topic is required"),

  body("difficulty")
    .notEmpty()
    .withMessage("Difficulty is required")
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),

  body("tags").optional().isArray().withMessage("Tags must be an array"),

  body("tags.*").optional().isString().withMessage("Each tag must be a string"),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be a boolean"),

  body("previouslyAskedIn")
    .optional()
    .isArray()
    .withMessage("Previously asked exams must be an array"),

  body("previouslyAskedIn.*")
    .optional()
    .isMongoId()
    .withMessage("Invalid exam ID"),
];

// UPDATE QUESTION VALIDATOR
const updateQuestionValidator = [
  param("questionId").isMongoId().withMessage("Invalid question ID"),

  ...createQuestionValidator,
];

// QUESTION ID VALIDATOR
const questionIdValidator = [
  param("questionId").isMongoId().withMessage("Invalid question ID"),
];

// SUBMIT QUESTION VALIDATOR
const submitQuestionValidator = [
  body("optionId")
    .trim()
    .notEmpty()
    .withMessage("Option id required.")
    .bail()
    .isMongoId()
    .withMessage("Option id must be mongoose id."),

  ...questionIdValidator,
];

module.exports = {
  createQuestionValidator,
  updateQuestionValidator,
  questionIdValidator,
  submitQuestionValidator,
};
