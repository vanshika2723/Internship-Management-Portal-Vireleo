
const mongoose = require("mongoose");

const performanceReviewSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reviewType: {
      type: String,
      enum: ["Weekly", "Monthly", "Final"],
      required: true,
    },

    reviewPeriod: {
      type: String,
      required: true,
      trim: true,
    },

    scores: {
      punctuality: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
      taskCompletion: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
      submissionQuality: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
      technicalQuality: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
      communication: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
      consistency: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
      },
    },

    feedback: {
      type: String,
      required: true,
      trim: true,
    },

    improvementSuggestions: {
      type: String,
      trim: true,
      default: "",
    },

    reviewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Calculate average score out of 5
performanceReviewSchema.virtual("averageScore").get(function () {
  const values = Object.values(this.scores.toObject());
  return values.reduce((total, score) => total + score, 0) / values.length;
});

// Calculate percentage score
performanceReviewSchema.virtual("percentage").get(function () {
  return (this.averageScore / 5) * 100;
});

performanceReviewSchema.set("toJSON", { virtuals: true });
performanceReviewSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("PerformanceReview", performanceReviewSchema);
