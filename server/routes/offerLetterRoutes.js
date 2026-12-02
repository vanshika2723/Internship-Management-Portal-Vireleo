
const express = require("express");
const router = express.Router();

const {
  issueOfferLetter,
  getAllOfferLetters,
  getMyOfferLetters,
  revokeOfferLetter,
  downloadOfferLetter,
} = require("../controllers/offerLetterController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Admin: Issue offer letter
router.post(
  "/issue",
  authorizeRoles("Admin"),
  issueOfferLetter
);

// Admin: View all offer letters
router.get(
  "/",
  authorizeRoles("Admin"),
  getAllOfferLetters
);

// Intern: View own offer letters
router.get(
  "/my",
  authorizeRoles("Intern"),
  getMyOfferLetters
);

// Admin: Revoke offer letter
router.patch(
  "/:id/revoke",
  authorizeRoles("Admin"),
  revokeOfferLetter
);

// Admin or owner intern: Download PDF
router.get(
  "/download/:id",
  authorizeRoles("Admin", "Intern"),
  downloadOfferLetter
);

module.exports = router;
