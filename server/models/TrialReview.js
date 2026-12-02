
const mongoose = require("mongoose");

// Individual trial day evaluation
const trialDaySchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      enum: [1, 2, 3],
      required: true,
    },

    evaluation: {
      type: Map,
      of: Boolean,
      default: {},
    },

    feedback: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

const trialReviewSchema = new mongoose.Schema(
  {
    internId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    trialStartDate: {
      type: Date,
      required: true,
    },

    trialEndDate: {
      type: Date,
      required: true,
    },

    dayReviews: {
      type: [trialDaySchema],
      default: [],
    },

    decision: {
      type: String,
      enum: ["Pending", "Approved", "Declined"],
      default: "Pending",
    },

    feedback: {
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

module.exports = mongoose.model("TrialReview", trialReviewSchema);
