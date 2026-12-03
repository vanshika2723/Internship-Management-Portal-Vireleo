const express = require("express");
const router = express.Router();

const {
  getAllHolidays,
  createHoliday,
  deleteHoliday,
} = require("../controllers/holidayController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Get all holidays - Admin and Intern
router.get("/", protect, getAllHolidays);

// Create holiday - Admin only
router.post("/", protect, authorizeRoles("Admin"), createHoliday);

// Delete holiday - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteHoliday);

module.exports = router;