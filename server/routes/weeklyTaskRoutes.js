const express = require("express");
const router = express.Router();

const {
  createWeeklyTask,
  getAllWeeklyTasks,
  getMyWeeklyTasks,
} = require("../controllers/weeklyTaskController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Admin routes
router.post("/create", authorizeRoles("Admin"), createWeeklyTask);
router.get("/all", authorizeRoles("Admin"), getAllWeeklyTasks);

// Intern route
router.get("/my", authorizeRoles("Intern"), getMyWeeklyTasks);

module.exports = router;