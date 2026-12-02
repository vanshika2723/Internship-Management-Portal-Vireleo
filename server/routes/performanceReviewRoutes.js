
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createPerformanceReview,
  getAllPerformanceReviews,
  getMyPerformanceReviews,
} = require("../controllers/performanceReviewController");

// Admin - Create evaluation
router.post("/create", protect, createPerformanceReview);

// Admin - View all evaluations
router.get("/all", protect, getAllPerformanceReviews);

// Intern - View own evaluations
router.get("/my", protect, getMyPerformanceReviews);

module.exports = router;
