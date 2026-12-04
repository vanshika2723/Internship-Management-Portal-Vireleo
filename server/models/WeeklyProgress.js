
const mongoose = require("mongoose");

const weeklyProgressSchema = new mongoose.Schema(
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

    // Intern's final weekly deliverables
    submittedRequirements: [
      {
        requirementType: {
          type: String,
          enum: [
            "githubUrl",
            "liveProjectUrl",
            "fridayVideo",
            "linkedinPost",
            "custom",
          ],
          required: true,
        },

        value: {
          type: String,
          trim: true,
          default: "",
        },

        submittedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // Previous weekly submission history
submissionHistory: [
  {
    submittedRequirements: [
      {
        requirementType: {
          type: String,
          enum: [
            "githubUrl",
            "liveProjectUrl",
            "fridayVideo",
            "linkedinPost",
            "linkedinScreenshot",
            "custom",
          ],
        },
        value: {
          type: String,
          trim: true,
          default: "",
        },
        submittedAt: {
          type: Date,
        },
      },
    ],

    status: {
      type: String,
      default: "",
    },

    missingItems: [String],

    adminFeedback: {
      type: String,
      default: "",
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

    submittedAt: {
      type: Date,
      default: null,
    },
  },
],

    // Current weekly progress status
    status: {
      type: String,
      enum: [
        "Not Started",
        "In Progress",
        "Incomplete",
        "Overdue",
        "Pending Review",
        "Approved / Counted",
        "Rejected",
        "Needs Revision",
      ],
      default: "Not Started",
    },

    missingItems: [
      {
        type: String,
        trim: true,
      },
    ],

    // Final Admin review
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

    // Week counting details
    isCounted: {
      type: Boolean,
      default: false,
    },

    countedAt: {
      type: Date,
      default: null,
    },

    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One progress record per intern per weekly task
weeklyProgressSchema.index(
  { weeklyTask: 1, intern: 1 },
  { unique: true }
);

module.exports = mongoose.model("WeeklyProgress", weeklyProgressSchema);
