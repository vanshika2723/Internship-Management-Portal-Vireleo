
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const uploadWeeklyProgress = require("../middleware/weeklyProgressUpload");

const {
  submitWeeklyProgress,
  getMyWeeklyProgress,
  getAllWeeklyProgress,
  reviewWeeklyProgress,
  saveWeeklyProgressUpload,
} = require("../controllers/weeklyProgressController");

// All routes require login
router.use(protect);

// Intern routes
router.post(
  "/submit",
  authorizeRoles("Intern"),
  submitWeeklyProgress
);

// Friday video and LinkedIn screenshot upload
router.post(
  "/upload-proof",
  authorizeRoles("Intern"),
  uploadWeeklyProgress,
  saveWeeklyProgressUpload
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
