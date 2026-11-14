const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

examSchema.index({ name: 1, year: 1 }, { unique: true });

const Exam = mongoose.model("Exam", examSchema);

module.exports = Exam;
