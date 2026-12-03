
const express = require("express");
const router = express.Router();

const {
  submitDailyReport,
  getMyDailyReports,
  getAllDailyReports,
  reviewDailyReport,
} = require("../controllers/dailyReportController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/dailyReportUpload");

// All routes require authentication
router.use(protect);

// INTERN ROUTES
router.post(
  "/submit",
  authorizeRoles("Intern"),
  upload.array("evidence", 5),
  submitDailyReport
);

router.get(
  "/my",
  authorizeRoles("Intern"),
  getMyDailyReports
);

// ADMIN ROUTES
router.get(
  "/all",
  authorizeRoles("Admin"),
  getAllDailyReports
);

router.patch(
  "/review/:id",
  authorizeRoles("Admin"),
  reviewDailyReport
);

module.exports = router;
