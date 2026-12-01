const express = require("express");
const router = express.Router();

const {
  getPendingInterns,
  getAllInterns,
  approveIntern,
  rejectIntern,
} = require("../controllers/adminController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All admin routes require Admin authentication
router.use(protect, authorizeRoles("Admin"));

// Get pending intern registrations
router.get("/pending-interns", getPendingInterns);

// Get all active interns (for weekly task assignment)
router.get("/interns", getAllInterns);

// Approve intern
router.patch("/approve-intern/:id", approveIntern);

// Reject intern
router.patch("/reject-intern/:id", rejectIntern);

module.exports = router;