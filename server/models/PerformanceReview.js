
const mongoose = require("mongoose");

const criteria = [
  "punctuality",
  "taskCompletion",
  "submissionQuality",
  "technicalQuality",
  "communication",
  "consistency",
];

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

    department: {
      type: String,
      default: "",
      trim: true,
    },

    batch: {
      type: String,
      default: "",
      trim: true,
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

    scoringScale: {
      type: String,
      enum: ["1-5", "0-100"],
      default: "1-5",
    },

    scores: {
      punctuality: { type: Number, required: true, min: 0, max: 100 },
      taskCompletion: { type: Number, required: true, min: 0, max: 100 },
      submissionQuality: { type: Number, required: true, min: 0, max: 100 },
      technicalQuality: { type: Number, required: true, min: 0, max: 100 },
      communication: { type: Number, required: true, min: 0, max: 100 },
      consistency: { type: Number, required: true, min: 0, max: 100 },
    },

    weights: {
      punctuality: { type: Number, default: 16.67, min: 0, max: 100 },
      taskCompletion: { type: Number, default: 16.67, min: 0, max: 100 },
      submissionQuality: { type: Number, default: 16.67, min: 0, max: 100 },
      technicalQuality: { type: Number, default: 16.67, min: 0, max: 100 },
      communication: { type: Number, default: 16.66, min: 0, max: 100 },
      consistency: { type: Number, default: 16.66, min: 0, max: 100 },
    },

    performanceMetrics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    reviewerNotes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    scoreSource: {
      type: String,
      enum: ["Manual", "Automatic", "Mixed"],
      default: "Manual",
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

// Validate score range and weights
performanceReviewSchema.pre("validate", function () {
  const maxScore = this.scoringScale === "0-100" ? 100 : 5;
  const minScore = this.scoringScale === "0-100" ? 0 : 1;

  for (const key of criteria) {
    const score = this.scores?.[key];

    if (
      typeof score !== "number" ||
      score < minScore ||
      score > maxScore
    ) {
      throw new Error(
        `Invalid ${key} score. Allowed range: ${
          this.scoringScale === "0-100" ? "0–100" : "1–5"
        }.`
      );
    }
  }

  const totalWeight = criteria.reduce(
    (total, key) => total + (this.weights?.[key] || 0),
    0
  );

  if (Math.abs(totalWeight - 100) > 0.1) {
    throw new Error("Performance weights must total 100.");
  }
});

// Average score
performanceReviewSchema.virtual("averageScore").get(function () {
  const values = criteria.map((key) => this.scores[key]);

  return values.reduce((total, score) => total + score, 0) / values.length;
});

// Weighted performance score
performanceReviewSchema.virtual("weightedScore").get(function () {
  return criteria.reduce((total, key) => {
    return total + this.scores[key] * this.weights[key];
  }, 0) / 100;
});

performanceReviewSchema.set("toJSON", { virtuals: true });
performanceReviewSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model(
  "PerformanceReview",
  performanceReviewSchema
);