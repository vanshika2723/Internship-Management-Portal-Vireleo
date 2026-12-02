const express = require("express");
const router = express.Router();

const {
  createCorrectionRequest,
  getMyCorrectionRequests,
  getAllCorrectionRequests,
  reviewCorrectionRequest,
} = require("../controllers/attendanceCorrectionController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Intern routes
router.post(
  "/",
  protect,
  authorizeRoles("Intern"),
  createCorrectionRequest
);

router.get(
  "/my",
  protect,
  authorizeRoles("Intern"),
  getMyCorrectionRequests
);

// Admin routes
router.get(
  "/all",
  protect,
  authorizeRoles("Admin"),
  getAllCorrectionRequests
);

router.put(
  "/review/:id",
  protect,
  authorizeRoles("Admin"),
  reviewCorrectionRequest
);

module.exports = router;