
const mongoose = require("mongoose");

// Uploaded evidence file details
const evidenceSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      default: "",
    },
    size: {
      type: Number,
      default: 0,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// Previous submission versions
const reportVersionSchema = new mongoose.Schema(
  {
    version: {
      type: Number,
      required: true,
    },
    workCompleted: String,
    tasksWorked: String,
    challenges: String,
    tomorrowPlan: String,
    projectLink: String,
    commitLink: String,
    evidence: {
      type: [evidenceSchema],
      default: [],
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// Admin review history
const reviewHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Accepted", "Rejected", "Needs Revision"],
      required: true,
    },
    feedback: {
      type: String,
      default: "",
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewedAt: {
      type: Date,
      default: Date.now,
    },
    versionReviewed: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const dailyReportSchema = new mongoose.Schema(
  {
    internId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dateKey: {
      type: String,
      required: true,
    },

    workCompleted: {
      type: String,
      required: true,
      trim: true,
    },

    tasksWorked: {
      type: String,
      required: true,
      trim: true,
    },

    challenges: {
      type: String,
      default: "",
      trim: true,
    },

    tomorrowPlan: {
      type: String,
      required: true,
      trim: true,
    },

    projectLink: {
      type: String,
      default: "",
      trim: true,
    },

    commitLink: {
      type: String,
      default: "",
      trim: true,
    },

    // Current submission evidence files
    evidence: {
      type: [evidenceSchema],
      default: [],
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Submitted",
        "Accepted",
        "Rejected",
        "Needs Revision",
      ],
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

    // Current submission version
    version: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Previous submitted versions
    previousVersions: {
      type: [reportVersionSchema],
      default: [],
    },

    // Complete Admin review history
    reviewHistory: {
      type: [reviewHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// One report record per intern per day
dailyReportSchema.index(
  { internId: 1, dateKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("DailyReport", dailyReportSchema);
