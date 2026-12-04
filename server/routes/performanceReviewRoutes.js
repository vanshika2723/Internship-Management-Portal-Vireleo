
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createPerformanceReview,
  getAllPerformanceReviews,
  getMyPerformanceReviews,
  getPerformanceAnalytics,
} = require("../controllers/performanceReviewController");

router.use(protect);

// Admin routes
router.post(
  "/create",
  authorizeRoles("Admin"),
  createPerformanceReview
);

router.get(
  "/all",
  authorizeRoles("Admin"),
  getAllPerformanceReviews
);

router.get(
  "/analytics",
  authorizeRoles("Admin"),
  getPerformanceAnalytics
);

// Intern route
router.get(
  "/my",
  authorizeRoles("Intern"),
  getMyPerformanceReviews
);

module.exports = router;
