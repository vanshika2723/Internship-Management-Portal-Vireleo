
const mongoose = require("mongoose");

const taskSubmissionSchema = new mongoose.Schema(
  {
    weeklyTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WeeklyTask",
      required: true,
    },

    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      required: true,
    },

    workCompleted: {
      type: String,
      required: true,
      trim: true,
    },

    workInProgress: {
      type: String,
      default: "",
      trim: true,
    },

    learning: {
      type: String,
      required: true,
      trim: true,
    },

    challenges: {
      type: String,
      default: "",
      trim: true,
    },

    nextSteps: {
      type: String,
      default: "",
      trim: true,
    },

    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },

    liveProjectUrl: {
      type: String,
      default: "",
      trim: true,
    },

    evidence: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Submitted", "Accepted", "Needs Revision", "Rejected"],
      default: "Submitted",
    },

    adminFeedback: {
      type: String,
      default: "",
      trim: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

taskSubmissionSchema.index(
  { weeklyTask: 1, intern: 1, day: 1 },
  { unique: true }
);

module.exports = mongoose.model("TaskSubmission", taskSubmissionSchema);