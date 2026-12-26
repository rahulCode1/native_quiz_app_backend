const Question = require("../model/question_model");
const Subject = require("../model/subject_model");
const HttpError = require("../utils/http_error");
const { validationResult } = require("express-validator");
const Exam = require("../model/exam_model");
const UserQuestionProgress = require("../model/user_progress_model");
const UserStats = require("../model/user_stats_model");

// Cache the published count for 60s instead of counting on every request
let cachedTotal = { value: 0, expires: 0 };
const getTotalQuestions = async () => {
  if (Date.now() > cachedTotal.expires) {
    cachedTotal = {
      value: await Question.countDocuments({ isPublished: true }),
      expires: Date.now() + 60_000,
    };
  }
  return cachedTotal.value;
};

const getQuestions = async (req, res, next) => {
  try {
    const { userId } = req.userData;

    console.log(req.query)

    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const { cursor } = req.query; // last _id from the previous page

    const filter = { isPublished: true };
    if (cursor) filter._id = { $lt: cursor };

    // Fetch limit + 1 to know if there is a next page
    const docs = await Question.find(filter)
      .select("-options.isCorrect -previouslyAskedIn")
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = docs.length > limit;
    const questions = hasMore ? docs.slice(0, limit) : docs;

    // One query for the whole page; served by the {user, question} index
    const [progress, stats, totalQuestions] = await Promise.all([
      UserQuestionProgress.find({
        user: userId,
        question: { $in: questions.map((q) => q._id) },
      })
        .select("question isAnswered isSolved attempts")
        .lean(),
      UserStats.findOne({ user: userId }).lean(),
      getTotalQuestions(),
    ]);

    const progressMap = new Map(
      progress.map((p) => [p.question.toString(), p]),
    );

    const result = questions.map((q) => {
      const p = progressMap.get(q._id.toString());
      return {
        ...q,
        isAnswered: p?.isAnswered ?? false,
        isSolved: p?.isSolved ?? false,
        totalAttempts: p?.attempts.length ?? 0,
        attempts: (p?.attempts ?? []).map((a) => ({
          selectedOption: a.selectedOption.toString(),
          isCorrect: a.isCorrect,
          attemptedAt: a.attemptedAt,
        })),
        explanation: p?.isAnswered ? q.explanation : "",
      };
    });

    res.status(200).json({
      success: true,
      questions: result,
      stats: {
        totalQuestions,
        totalSolved: stats?.totalSolved ?? 0,
        totalAttempted: stats?.totalAttempted ?? 0,
      },
      pagination: {
        nextCursor: hasMore ? questions[questions.length - 1]._id : null,
        hasMore,
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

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

  const { userId } = req.userData;

  const formatQuestion = req.body.map((ques) => ({
    question: ques.question,
    options: ques.options,
    explanation: ques.explanation,
    subject: ques.subject,
    topic: ques.topic,
    difficulty: ques.difficulty,
    tags: ques.tags,
    isPublished: ques.isPublished,
    previouslyAskedIn: ques.previouslyAskedIn,
    createdBy: userId,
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
      createdBy: "6b2e624ad83ca295661d778f",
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

const submitAnswer = async (req, res, next) => {
  try {
    const { userId } = req.userData;
    const { questionId } = req.params;
    const { optionId } = req.body;

    const question = await Question.findOne({
      _id: questionId,
      isPublished: true,
    })
      .select("options explanation")
      .lean();
    if (!question) return next(new HttpError("Question not found", 404));

    const option = question.options.find((o) => o._id.toString() === optionId);
    if (!option) return next(new HttpError("Invalid option", 400));

    const isCorrect = option.isCorrect;
    const now = new Date();

    let previous;
    try {
      // Matches only if NOT solved yet; upserts on first attempt.
      previous = await UserQuestionProgress.findOneAndUpdate(
        { user: userId, question: questionId, isSolved: false },
        {
          $push: {
            attempts: { selectedOption: optionId, isCorrect, attemptedAt: now },
          },
          $set: {
            isAnswered: true,
            ...(isCorrect && { isSolved: true, solvedAt: now }),
          },
        },
        { upsert: true, returnDocument: "before" }, // returns the doc BEFORE the update (null if inserted)
      );
    } catch (err) {
      // Unique index hit: a doc exists with isSolved: true
      if (err.code === 11000) {
        return res
          .status(409)
          .json({ success: false, message: "Already solved" });
      }
      throw err;
    }

    // Update counters exactly once per transition
    const ops = [];
    const statsInc = {};
    if (!previous) statsInc.totalAttempted = 1; // first ever attempt
    if (isCorrect) {
      statsInc.totalSolved = 1; // first solve (guaranteed by isSolved:false filter)
      ops.push(
        Question.updateOne({ _id: questionId }, { $inc: { solved: 1 } }),
      );
    }
    if (Object.keys(statsInc).length) {
      ops.push(
        UserStats.updateOne(
          { user: userId },
          { $inc: statsInc },
          { upsert: true },
        ),
      );
    }
    await Promise.all(ops);

    res.status(200).json({
      success: true,
      isCorrect,
      isSolved: isCorrect,
      explanation: question.explanation, // revealed after any attempt, as in your list API
    });
  } catch (error) {
    next(error);
  }
};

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
  submitAnswer,
  createManyQuestion,
};
