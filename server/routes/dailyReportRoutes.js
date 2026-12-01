const express = require("express");
const router = express.Router();

const {
  submitDailyReport,
  getMyDailyReports,
} = require("../controllers/dailyReportController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect);
router.use(authorizeRoles("Intern"));

router.post("/submit", submitDailyReport);
router.get("/my", getMyDailyReports);

module.exports = router;