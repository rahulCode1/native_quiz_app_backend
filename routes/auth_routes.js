const express = require("express");
const router = express.Router();

const {
  checkPhone,
  handleSendOtp,
  verifyOtp,
  getNewToken,
  logOut,
} = require("../controller/auth_controller");

const {
  perIp,
  onePerMinute,
  fivePerHour,
} = require("../middleware/auth/limit");

const authCheck = require("../middleware/auth/auth_check");

// SEND OTP
router.post(
  "/send-otp",
  perIp,
  checkPhone,
  onePerMinute,
  fivePerHour,
  handleSendOtp,
);

// VERIFY OTP
router.post("/verify-otp", perIp, checkPhone, verifyOtp);

// REFRESH TOKEN
router.post("/refresh", perIp, getNewToken);

// LOGOUT
router.post("/logout", authCheck, logOut);

module.exports = router;
