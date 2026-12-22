const { validationResult } = require("express-validator");
const HttpError = require("../../utils/http_error");

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    
    const formetedErrors = errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    return next(new HttpError("Validation failed", 400, formetedErrors));
  }

  next();
};

module.exports = validate;
