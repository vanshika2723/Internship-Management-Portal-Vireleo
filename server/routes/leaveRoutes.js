const express = require("express");
const router = express.Router();

const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  reviewLeave,
} = require("../controllers/leaveController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Intern routes
router.post("/apply", protect, authorizeRoles("Intern"), applyLeave);
router.get("/my", protect, authorizeRoles("Intern"), getMyLeaves);

// Admin routes
router.get("/all", protect, authorizeRoles("Admin"), getAllLeaves);
router.put("/review/:id", protect, authorizeRoles("Admin"), reviewLeave);

module.exports = router;