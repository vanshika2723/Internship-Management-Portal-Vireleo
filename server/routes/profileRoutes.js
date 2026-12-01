const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

// Get profile
router.get("/", protect, getMyProfile);

// Update profile
router.put("/", protect, updateMyProfile);

module.exports = router;