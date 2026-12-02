
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  submitWeeklyProgress,
  getMyWeeklyProgress,
  getAllWeeklyProgress,
  reviewWeeklyProgress,
} = require("../controllers/weeklyProgressController");

// All routes require login
router.use(protect);

// Intern routes
router.post("/submit", submitWeeklyProgress);
router.get("/my", getMyWeeklyProgress);

// Admin routes
router.get("/all", getAllWeeklyProgress);
router.patch("/review/:id", reviewWeeklyProgress);

module.exports = router;
