const express = require("express");
const router = express.Router();

const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionById,
  createManyQuestion,
} = require("../controller/question_controller");

const {
  createQuestionValidator,
  questionIdValidator,
  updateQuestionValidator,
} = require("../middleware/validator/question_validator.js");

// GET ALL QUESTIONS
router.get("/", getQuestions);

// CREATE MANY QUESTIONS
router.post("/many", createManyQuestion);

// CREATE QUESTION
router.post("/", createQuestionValidator, createQuestion);

// GET QUESTION BY ID
router.get("/:questionId", questionIdValidator, getQuestionById);

// UPDATE QUESTION
router.patch("/:questionId", updateQuestionValidator, updateQuestion);

// DELETE QUESTION
router.delete("/:questionId", questionIdValidator, deleteQuestion);

module.exports = router;
