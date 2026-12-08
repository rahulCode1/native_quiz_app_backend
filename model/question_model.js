const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },

    isCorrect: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: true,
  },
);

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },

    options: {
      type: [optionSchema],
      required: true,

      validate: {
        validator: function (options) {
          return options.length >= 2;
        },

        message: "Question must have at least 2 options",
      },
    },

    explanation: {
      type: String,
      default: "",
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },

    topic: {
      type: String,

      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    hints: [
      {
        type: String,
        trim: true,
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    solved: {
      type: Number,
      default: 0,
    },

    previouslyAskedIn: [
      {
        type: mongoose.Types.ObjectId,
        ref: "Exam",
      },
    ],
  },

  {
    timestamps: true,
  },
);

questionSchema.index({
  isPublished: 1,
  createdAt: -1,
  _id: -1,
});

const Question = mongoose.model("Question", questionSchema);

module.exports = Question;
