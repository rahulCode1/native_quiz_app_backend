const Subject = require("../model/subject_model");
const HttpError = require("../utils/http_error.js");
const { validationResult } = require("express-validator");

// INSERT MULTIPLE SUBJECTS

const createManySubjects = async (req, res, next) => {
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

    const subjects = req.body;

    // Prepare subjects
    const formattedSubjects = subjects.map((subject) => ({
      name: subject.name.trim(),
      description: subject.description || "",
    }));

    // Insert subjects
    const createdSubjects = await Subject.insertMany(formattedSubjects);

    res.status(201).json({
      message: "Subjects created successfully",
      total: createdSubjects.length,
      subjects: createdSubjects.map((subject) =>
        subject.toObject({ getters: true }),
      ),
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(new HttpError("Some subjects already exist", 409));
    }

    next(error);
  }
};

// CREATE SUBJECT
const createSubject = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(
      new HttpError(errors.array()[0].msg || "Validation failed.", 400),
    );
  }

  const { name, description } = req.body;

  try {
    const existingSubject = await Subject.findOne({ name });

    if (existingSubject) {
      return next(new HttpError("Subject already exists", 409));
    }

    const subject = new Subject({
      name,
      description,
    });

    await subject.save();

    res.status(201).json({
      message: "Subject created successfully",
      subject: subject.toObject({ getters: true }),
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(new HttpError("Subject already exists", 409));
    }

    next(err);
  }
};

// GET ALL SUBJECTS
const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });

    res.status(200).json({
      message: "Subjects fetched successfully",
      subjects: subjects.map((subject) => subject.toObject({ getters: true })),
    });
  } catch (err) {
    next(err);
  }
};

// GET SINGLE SUBJECT
const getSubjectById = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(
      new HttpError(errors.array()[0].msg || "Invalid subject id.", 400),
    );
  }

  const { subjectId } = req.params;

  try {
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return next(new HttpError("Subject not found", 404));
    }

    res.status(200).json({
      subject: subject.toObject({ getters: true }),
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE SUBJECT
const updateSubject = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(
      new HttpError(errors.array()[0].msg || "Validation failed.", 400),
    );
  }

  const { subjectId } = req.params;
  const { name, description } = req.body;

  try {
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return next(new HttpError("Subject not found", 404));
    }

    const existingSubject = await Subject.findOne({
      name,
      _id: { $ne: subjectId },
    });

    if (existingSubject) {
      return next(new HttpError("Subject already exists", 409));
    }

    subject.name = name;
    subject.description = description;

    await subject.save();

    res.status(200).json({
      message: "Subject updated successfully",
      subject: subject.toObject({ getters: true }),
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(new HttpError("Subject already exists", 409));
    }

    next(err);
  }
};

// DELETE SUBJECT
const deleteSubject = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(
      new HttpError(errors.array()[0].msg || "Invalid subject id.", 400),
    );
  }

  const { subjectId } = req.params;

  try {
    const subject = await Subject.findByIdAndDelete(subjectId);

    if (!subject) {
      return next(new HttpError("Subject not found", 404));
    }

    res.status(200).json({
      message: "Subject deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createManySubjects,
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
};
