
const express = require("express");
const router = express.Router();

const {
  getPendingInterns,
  getAllInterns,
  approveIntern,
  rejectIntern,
  approveInternshipCompletion,
  updateInternStartDate,
  updateInternEndDate,
  getTrialReviews,
  getTrialReviewDetails,
  updateTrialDayReview,
  decideTrial,
  activateIntern,
  updateInternDetails,
  deactivateIntern,
  suspendIntern,
  unsuspendIntern,
  assignSupervisor,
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
router.patch("/activate-intern/:id", activateIntern);
router.patch("/deactivate-intern/:id", deactivateIntern);
router.patch("/suspend-intern/:id", suspendIntern);
router.patch("/unsuspend-intern/:id", unsuspendIntern);
// Update Intern Department and Batch
router.patch("/update-intern-details/:id", updateInternDetails);
// Assign Supervisor
router.patch("/assign-supervisor/:id", assignSupervisor);

// Internship completion
router.patch(
  "/approve-completion/:id",
  approveInternshipCompletion
);

// Internship dates
router.patch("/update-start-date/:id", updateInternStartDate);
router.patch("/update-end-date/:id", updateInternEndDate);

// Trial review
router.get("/trial-reviews", getTrialReviews);
router.get("/trial-reviews/:id", getTrialReviewDetails);
router.patch("/trial-reviews/:id/day", updateTrialDayReview);
router.patch("/trial-reviews/:id/decision", decideTrial);

module.exports = router;
