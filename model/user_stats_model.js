const mongoose = require("mongoose");

const userStatsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  totalSolved: { type: Number, default: 0 },
  totalAttempted: { type: Number, default: 0 },
});

module.exports = mongoose.model("UserStats", userStatsSchema);