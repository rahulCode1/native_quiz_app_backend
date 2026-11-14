const Exam = require("../model/exam_model");
const HttpError = require("../utils/http_error");
const { validationResult } = require("express-validator");

// CREATE MANY EXAMS
const createManyExams = async (req, res, next) => {
  try {
    // Express validator errors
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

    const exams = req.body;

    // Prepare subjects
    const formattedExams = exams.map((subject) => ({
      name: subject.name.trim(),
      year: Number(subject.year) || "",
    }));

    // Insert subjects
    const createdExams = await Exam.insertMany(formattedExams);

    res.status(201).json({
      message: "Exams created successfully",
      total: createdExams.length,
      exams: createdExams.map((exam) => exam.toObject({ getters: true })),
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(new HttpError("Some exams already exist", 409));
    }

    next(error);
  }
};

// CREATE EXAM
const createExam = async (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return next(new HttpError(error.array()[0].msg || "Invalid input", 400));
  }

  const { name, year } = req.body;

  try {
    const existingExam = await Exam.findOne({ name, year });

    if (existingExam) {
      return next(new HttpError("Exam already exists", 409));
    }

    const exam = new Exam({
      name,
      year,
    });

    await exam.save();

    res.status(201).json({
      message: "Exam created successfully",
      exam,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL EXAMS
const getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find().select("name year").sort({ year: -1 });

    res.status(200).json({
      message: "Exams fetched successfully.",
      exams: exams.map((exam) => exam.toObject({ getters: true })),
    });
  } catch (err) {
    next(err);
  }
};

// GET SINGLE EXAM
const getExamById = async (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return next(new HttpError(error.array()[0].msg || "Invalid exam id", 400));
  }

  const { examId } = req.params;

  try {
    const exam = await Exam.findById(examId);

    if (!exam) {
      return next(new HttpError("Exam not found", 404));
    }

    res.status(200).json({
      exam,
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE EXAM
const updateExam = async (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return next(new HttpError(error.array()[0].msg || "Invalid input", 400));
  }

  const { examId } = req.params;
  const { name, year } = req.body;

  try {
    const exam = await Exam.findById(examId);

    if (!exam) {
      return next(new HttpError("Exam not found", 404));
    }

    exam.name = name;
    exam.year = year;

    await exam.save();

    res.status(200).json({
      message: "Exam updated successfully",
      exam: exam.toObject({ getters: true }),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE EXAM
const deleteExam = async (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return next(new HttpError(error.array()[0].msg || "Invalid exam id", 400));
  }

  const { examId } = req.params;

  try {
    const exam = await Exam.findByIdAndDelete(examId);

    if (!exam) {
      return next(new HttpError("Exam not found", 404));
    }

    res.status(200).json({
      message: "Exam deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createManyExams,
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
};
