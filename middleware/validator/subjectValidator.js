import { body, param } from "express-validator";

export const createSubjectValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Subject name is required")
    .isLength({ min: 3 })
    .withMessage("Subject name must be at least 3 characters long"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim(),
];

export const updateSubjectValidator = [
  param("subjectId").isMongoId().withMessage("Invalid subject ID"),

  ...createSubjectValidator,
];

export const subjectIdValidator = [
  param("subjectId").isMongoId().withMessage("Invalid subject ID"),
];

export const createManySubjectsValidator = [
  body("*.name")
    .trim()
    .notEmpty()
    .withMessage("Subject name is required")
    .isLength({ min: 3 })
    .withMessage("Subject name must be at least 3 characters long"),

  body("*.description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .trim(),
];
