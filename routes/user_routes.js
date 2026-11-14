const express = require("express");
const router = express.Router();

const { signup, login } = require("../controller/user_controller");

const {
  signupValidator,
  loginValidator,
} = require("../middleware/validator/user_validator.js");

// SIGNUP
router.post("/signup", signupValidator, signup);

// LOGIN
router.post("/login", loginValidator, login);

module.exports = router;
