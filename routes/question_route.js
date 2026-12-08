const express = require("express");
const router = express.Router();

const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionById,
  createManyQuestion,
  submitAnswer,
} = require("../controller/question_controller");

const {
  createQuestionValidator,
  questionIdValidator,
  updateQuestionValidator,
  submitQuestionValidator,
} = require("../middleware/validator/question_validator.js");

const authCheck = require("../middleware/auth/auth_check.js");

// GET ALL QUESTIONS
router.get("/", authCheck, getQuestions);

// CREATE QUESTION
router.post("/", createQuestionValidator, authCheck, createQuestion);

// CREATE MANY QUESTIONS
router.post("/many", authCheck, createManyQuestion);

// SUBMIT ANSWER
router.post(
  "/submit/:questionId",
  submitQuestionValidator,
  authCheck,
  submitAnswer,
);


// GET QUESTION BY ID
router.get("/:questionId", questionIdValidator, authCheck, getQuestionById);

// UPDATE QUESTION
router.patch(
  "/:questionId",
  updateQuestionValidator,
  authCheck,
  updateQuestion,
);

// DELETE QUESTION
router.delete("/:questionId", questionIdValidator, authCheck, deleteQuestion);

module.exports = router;
