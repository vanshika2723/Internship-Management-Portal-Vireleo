
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  submitWeeklyProgress,
  getMyWeeklyProgress,
  getAllWeeklyProgress,
  reviewWeeklyProgress,
} = require("../controllers/weeklyProgressController");

// All routes require login
router.use(protect);

// Intern routes
router.post(
  "/submit",
  authorizeRoles("Intern"),
  submitWeeklyProgress
);

router.get(
  "/my",
  authorizeRoles("Intern"),
  getMyWeeklyProgress
);

// Admin routes
router.get(
  "/all",
  authorizeRoles("Admin"),
  getAllWeeklyProgress
);

router.patch(
  "/review/:id",
  authorizeRoles("Admin"),
  reviewWeeklyProgress
);

module.exports = router;
