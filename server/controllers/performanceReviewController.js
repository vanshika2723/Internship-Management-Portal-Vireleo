
const PerformanceReview = require("../models/PerformanceReview");

// Admin creates a performance review
const createPerformanceReview = async (req, res) => {
  try {
    const {
      intern,
      reviewType,
      reviewPeriod,
      scores,
      feedback,
      improvementSuggestions,
    } = req.body;

    if (!intern || !reviewType || !reviewPeriod || !scores || !feedback) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const requiredCriteria = [
      "punctuality",
      "taskCompletion",
      "submissionQuality",
      "technicalQuality",
      "communication",
      "consistency",
    ];

    for (const criteria of requiredCriteria) {
      const score = scores[criteria];

      if (score === undefined || score < 1 || score > 5) {
        return res.status(400).json({
          message: `Invalid score for ${criteria}. Score must be between 1 and 5.`,
        });
      }
    }

    const review = await PerformanceReview.create({
      intern,
      reviewedBy: req.user.id || req.user._id,
      reviewType,
      reviewPeriod,
      scores,
      feedback,
      improvementSuggestions,
    });

    const populatedReview = await PerformanceReview.findById(review._id)
      .populate("intern", "name email")
      .populate("reviewedBy", "name email");

    res.status(201).json({
      message: "Performance review created successfully.",
      review: populatedReview,
    });
  } catch (error) {
    console.error("Create Performance Review Error:", error);

    res.status(500).json({
      message: "Failed to create performance review.",
      error: error.message,
    });
  }
};

// Admin gets all performance reviews
const getAllPerformanceReviews = async (req, res) => {
  try {
    const reviews = await PerformanceReview.find()
      .populate("intern", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get All Performance Reviews Error:", error);

    res.status(500).json({
      message: "Failed to fetch performance reviews.",
      error: error.message,
    });
  }
};

// Intern gets their own performance reviews
const getMyPerformanceReviews = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const reviews = await PerformanceReview.find({ intern: userId })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get My Performance Reviews Error:", error);

    res.status(500).json({
      message: "Failed to fetch your performance reviews.",
      error: error.message,
    });
  }
};

module.exports = {
  createPerformanceReview,
  getAllPerformanceReviews,
  getMyPerformanceReviews,
};
