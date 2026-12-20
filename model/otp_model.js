const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  sessionId: { type: String, required: true }, // from 2Factor
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 600 }, // deleted after 10 minutes
});

const Otp = mongoose.model("Otp", otpSchema);
module.exports = Otp;