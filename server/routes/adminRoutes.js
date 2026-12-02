
const express = require("express");
const router = express.Router();

const {
  getPendingInterns,
  getAllInterns,
  approveIntern,
  rejectIntern,
  approveInternshipCompletion,
  updateInternStartDate,
  getTrialReviews,
  getTrialReviewDetails,
  updateTrialDayReview,
  decideTrial,
} = require("../controllers/adminController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All admin routes require Admin authentication
router.use(protect, authorizeRoles("Admin"));

// Intern registration
router.get("/pending-interns", getPendingInterns);
router.get("/interns", getAllInterns);
router.patch("/approve-intern/:id", approveIntern);
router.patch("/reject-intern/:id", rejectIntern);

// Internship completion
router.patch(
  "/approve-completion/:id",
  approveInternshipCompletion
);

// Update start date and schedule 3-day trial
router.patch("/update-start-date/:id", updateInternStartDate);

// Trial review
router.get("/trial-reviews", getTrialReviews);
router.get("/trial-reviews/:id", getTrialReviewDetails);
router.patch("/trial-reviews/:id/day", updateTrialDayReview);
router.patch("/trial-reviews/:id/decision", decideTrial);

module.exports = router;
