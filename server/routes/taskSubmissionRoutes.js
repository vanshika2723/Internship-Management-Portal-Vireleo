
const express = require("express");
const router = express.Router();

const {
  submitDailyTask,
  getMySubmissions,
  getAllSubmissions,
  reviewSubmission,
} = require("../controllers/taskSubmissionController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect);

// Intern routes
router.post("/submit", authorizeRoles("Intern"), submitDailyTask);
router.get("/my", authorizeRoles("Intern"), getMySubmissions);

// Admin routes
router.get("/all", authorizeRoles("Admin"), getAllSubmissions);
router.patch(
  "/review/:id",
  authorizeRoles("Admin"),
  reviewSubmission
);

module.exports = router;
