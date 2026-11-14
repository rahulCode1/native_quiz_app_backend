const Question = require("../model/question_model");
const Subject = require("../model/subject_model");
const HttpError = require("../utils/http_error");
const { validationResult } = require("express-validator");
const Exam = require("../model/exam_model");

// CREATE MANY QUESTIONS
const createManyQuestion = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const formatQuestion = req.body.map((ques) => ({
    question: ques.question,
    options: ques.options,
    explanation: ques.explanation,
    subject: ques.subject,
    topic: ques.topic,
    difficulty: ques.difficulty,
    tags: ques.tags,
    isPublished: false,
    previouslyAskedIn: ques.previouslyAskedIn,
    createdBy: ques.createdBy,
  }));

  try {
    const questions = await Question.insertMany(formatQuestion);

    res.status(201).json({
      success: true,
      message: "Questions created successfully.",
      questions: questions.map((question) =>
        question.toObject({ getters: true }),
      ),
    });
  } catch (err) {
    next(err);
  }
};

// CREATE QUESTION
const createQuestion = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const {
    question,
    options,
    explanation,
    subject,
    topic,
    difficulty,
    tags,
    isPublished,
    previouslyAskedIn,
  } = req.body;

  try {
    // CHECK SUBJECT
    const existingSubject = await Subject.findById(subject);

    if (!existingSubject) {
      return next(new HttpError("Subject not found", 404));
    }

    // CHECK OPTIONS
    const correctOptions = options.filter(
      (option) => option.isCorrect === true,
    );

    if (correctOptions.length !== 1) {
      return next(
        new HttpError("Question must have exactly one correct option", 400),
      );
    }

    // CREATE QUESTION
    const newQuestion = new Question({
      question,
      options,
      explanation,
      subject,
      topic,
      difficulty,
      tags,
      createdBy: "6ae852f42477e637aa44c1cb",
      isPublished,
      previouslyAskedIn,
    });

    await newQuestion.save();

    res.status(201).json({
      message: "Question created successfully",
      question: newQuestion.toObject({ getters: true }),
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE QUESTION
const updateQuestion = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const { questionId } = req.params;

  const {
    question,
    options,
    explanation,
    subject,
    topic,
    difficulty,
    tags,
    isPublished,
    previouslyAskedIn,
  } = req.body;

  try {
    // FIND QUESTION
    const existingQuestion = await Question.findById(questionId);

    if (!existingQuestion) {
      return next(new HttpError("Question not found", 404));
    }

    // CHECK SUBJECT
    if (subject !== undefined) {
      const existingSubject = await Subject.findById(subject);

      if (!existingSubject) {
        return next(new HttpError("Subject not found", 404));
      }
    }

    // CHECK OPTIONS
    if (options !== undefined) {
      if (!Array.isArray(options) || options.length < 2) {
        return next(
          new HttpError("Question must have at least 2 options", 400),
        );
      }

      const correctOptions = options.filter(
        (option) => option.isCorrect === true,
      );

      if (correctOptions.length !== 1) {
        return next(
          new HttpError("Question must have exactly one correct option", 400),
        );
      }
    }

    // UPDATE FIELDS
    if (question !== undefined) existingQuestion.question = question;

    if (options !== undefined) existingQuestion.options = options;

    if (explanation !== undefined) existingQuestion.explanation = explanation;

    if (subject !== undefined) existingQuestion.subject = subject;

    if (topic !== undefined) existingQuestion.topic = topic;

    if (difficulty !== undefined) existingQuestion.difficulty = difficulty;

    if (tags !== undefined) existingQuestion.tags = tags;

    if (isPublished !== undefined) existingQuestion.isPublished = isPublished;

    if (previouslyAskedIn !== undefined)
      existingQuestion.previouslyAskedIn = previouslyAskedIn;

    await existingQuestion.save();

    res.status(200).json({
      message: "Question updated successfully",
      question: existingQuestion,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL QUESTIONS
const getQuestions = async (req, res, next) => {
  const { page, limit } = req.query;
  try {
    const currentPage = parseInt(page) || 1;
    const pageLimit = parseInt(limit) || 10;
    const skip = (currentPage - 1) * pageLimit;

    const questions = await Question.find()
      .skip(skip)
      .limit(pageLimit)
      .populate("subject", "name")
      .populate("createdBy", "name")
      .populate("previouslyAskedIn", "name year")
      .sort({ createdAt: -1 });

    const totalQuestions = await Question.countDocuments();

    res.status(200).json({
      message: "Questions fetched successfully",

      questions: questions.map((question) =>
        question.toObject({ getters: true }),
      ),
      pagination: {
        totalQuestions,
        totalPages: Math.ceil(totalQuestions / pageLimit),
        currentPage,
        limit: pageLimit,
      },
    });
  } catch (err) {
    next(err);
  }
};

// DELETE QUESTION
const deleteQuestion = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const { questionId } = req.params;

  try {
    const question = await Question.findByIdAndDelete(questionId);

    if (!question) {
      return next(new HttpError("Question not found", 404));
    }

    res.status(200).json({
      message: "Question deleted successfully",
      questionId,
    });
  } catch (err) {
    next(err);
  }
};

// GET QUESTION BY ID
const getQuestionById = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const { questionId } = req.params;

  try {
    const question = await Question.findById(questionId).populate(
      "subject",
      "name",
    );

    if (!question) {
      return next(new HttpError("Question not found", 404));
    }

    res.status(200).json({
      message: "Question fetched successfully",
      question,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionById,
  getQuestions,
  createManyQuestion,
};
