const { body } = require("express-validator");

const googleSigninValidator = [
  body("idToken").trim().notEmpty().withMessage("Google ID token is required."),
];

module.exports = { googleSigninValidator };
