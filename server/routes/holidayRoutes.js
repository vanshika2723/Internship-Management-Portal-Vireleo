
const express = require("express");
const router = express.Router();

const {
  getAllHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday,
} = require("../controllers/holidayController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get holidays - Admin and Intern
router.get("/", protect, getAllHolidays);

// Create holiday - Admin only
router.post("/", protect, authorizeRoles("Admin"), createHoliday);

// Update holiday - Admin only
router.put("/:id", protect, authorizeRoles("Admin"), updateHoliday);

// Delete holiday - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteHoliday);

module.exports = router;
