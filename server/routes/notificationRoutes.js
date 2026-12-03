
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect);

// Intern notifications
router.get("/my", authorizeRoles("Intern"), getMyNotifications);
router.patch("/mark-all-read", authorizeRoles("Intern"), markAllAsRead);
router.patch("/:id/read", authorizeRoles("Intern"), markAsRead);

// Admin notifications
router.get("/admin/my", authorizeRoles("Admin"), getMyNotifications);
router.patch("/admin/mark-all-read", authorizeRoles("Admin"), markAllAsRead);
router.patch("/admin/:id/read", authorizeRoles("Admin"), markAsRead);

module.exports = router;
