
const express = require("express");
const router = express.Router();

const { getAuditLogs } = require("../controllers/auditLogController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Admin only - View audit logs
router.get("/", protect, authorizeRoles("Admin"), getAuditLogs);

module.exports = router;
