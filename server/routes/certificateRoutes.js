const express = require("express");
const router = express.Router();

const {
  issueCertificate,
  getAllCertificates,
  getMyCertificates,
  revokeCertificate,
  verifyCertificate,
    downloadCertificate,
} = require("../controllers/certificateController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Admin routes
router.post(
  "/issue",
  protect,
  authorizeRoles("Admin"),
  issueCertificate
);

router.get(
  "/all",
  protect,
  authorizeRoles("Admin"),
  getAllCertificates
);

router.patch(
  "/revoke/:id",
  protect,
  authorizeRoles("Admin"),
  revokeCertificate
);

// Intern routes
router.get(
  "/my",
  protect,
  authorizeRoles("Intern"),
  getMyCertificates
);

// Public verification route (no login required)
router.get(
  "/verify/:certificateId",
  verifyCertificate
);
router.get(
  "/download/:id",
  protect,
  authorizeRoles("Admin", "Intern"),
  downloadCertificate
);
module.exports = router;