
const express = require("express");
const router = express.Router();

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingsController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Get settings - Admin and Intern
router.get(
  "/",
  protect,
  authorizeRoles("Admin", "Intern"),
  getSettings
);

// Update settings - Admin only
router.put(
  "/",
  protect,
  authorizeRoles("Admin"),
  updateSettings
);

module.exports = router;
