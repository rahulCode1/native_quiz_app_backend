const express = require("express");
const router = express.Router();
const  {
  createManySubjects,
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} = require("../controller/subjectController.js");

const  {
  createSubjectValidator,
  updateSubjectValidator,
  subjectIdValidator,
  createManySubjectsValidator
} = require("../middleware/validator/subjectValidator.js");


// CREATE
router.post("/", createSubjectValidator, createSubject);

// CREATE MANY SUBJECTS
router.post("/many",createManySubjectsValidator,  createManySubjects)

// GET ALL
router.get("/", getSubjects);

// GET SINGLE
router.get("/:subjectId", subjectIdValidator, getSubjectById);

// UPDATE
router.patch("/:subjectId", updateSubjectValidator, updateSubject);

// DELETE
router.delete("/:subjectId", subjectIdValidator, deleteSubject);



module.exports = router;