const mongoose = require("mongoose");

const userQuestionProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },

    attempts: [
      {
        selectedOption: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },

        isCorrect: {
          type: Boolean,
          required: true,
        },

        attemptedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    isAnswered: {
      type: Boolean,
      default: false,
    },

    isSolved: {
      type: Boolean,
      default: false,
    },

    solvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// One progress document per user per question
userQuestionProgressSchema.index(
  {
    user: 1,
    question: 1,
  },
  {
    unique: true,
  },
);

const UserQuestionProgress = mongoose.model(
  "UserQuestionProgress",
  userQuestionProgressSchema,
);

module.exports = UserQuestionProgress;
