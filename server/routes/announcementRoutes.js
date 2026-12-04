
const express = require("express");
const router = express.Router();

const {
  createAnnouncement,
  getAllAnnouncements,
} = require("../controllers/announcementController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All announcement routes require Admin login
router.use(protect);
router.use(authorizeRoles("Admin"));

// Create announcement
router.post("/", createAnnouncement);

// Get all announcements
router.get("/", getAllAnnouncements);

module.exports = router;
