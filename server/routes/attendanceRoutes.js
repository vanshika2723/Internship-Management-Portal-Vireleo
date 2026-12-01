const express = require("express");
const router = express.Router();

const {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  correctAttendance,
} = require("../controllers/attendanceController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect);

// Intern Attendance
router.post("/clock-in", clockIn);
router.post("/clock-out", clockOut);
router.get("/my", getMyAttendance);

// Admin Attendance
router.get("/all", authorizeRoles("Admin"), getAllAttendance);

// Admin Attendance Correction
router.put(
  "/correct/:id",
  authorizeRoles("Admin"),
  correctAttendance
);

module.exports = router;