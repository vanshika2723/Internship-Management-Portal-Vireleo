const mongoose = require("mongoose");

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

    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Approved", "Needs Revision"],
      default: "Pending",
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
  {
    timestamps: true,
  }
);

// One daily report per intern per day
dailyReportSchema.index(
  { internId: 1, dateKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("DailyReport", dailyReportSchema);