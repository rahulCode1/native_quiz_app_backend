const express = require("express");
const router = express.Router();

const { userSignin } = require("../controller/auth_controller");
const { authLimiter } = require("../middleware/rate-limit/rate_limit");
const {
  googleSigninValidator,
} = require("../middleware/validator/auth_validator");

router.post("/google", authLimiter, googleSigninValidator, userSignin);

module.exports = router;
