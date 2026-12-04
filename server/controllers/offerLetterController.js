
const crypto = require("crypto");
const Notification = require("../models/Notification");
const OfferLetter = require("../models/OfferLetter");
const TrialReview = require("../models/TrialReview");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const generateOfferLetter = require("../utils/generateOfferLetter");

// Generate unique reference number
const generateReferenceNo = () => {
  return `VIR-OFFER-${new Date().getFullYear()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
};

// ISSUE OFFER LETTER - ADMIN
exports.issueOfferLetter = async (req, res) => {
  try {
    const {
      internId,
      internshipType,
      internshipDuration,
      expectedEndDate,
      terms,
      authorizedSignatory,
    } = req.body;

    if (
      !internId ||
      !internshipType?.trim() ||
      !internshipDuration?.trim() ||
      !terms?.trim() ||
      !authorizedSignatory?.trim()
    ) {
      return res.status(400).json({
        message: "All required offer letter details must be provided",
      });
    }

    const intern = await User.findById(internId);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Active") {
      return res.status(400).json({
        message: "Only active interns can receive offer letters",
      });
    }

    if (!intern.startDate) {
      return res.status(400).json({
        message: "Intern start date has not been configured",
      });
    }

    // Trial must be manually approved by Admin
    const trialReview = await TrialReview.findOne({
      internId: intern._id,
    });

    if (!trialReview || trialReview.decision !== "Approved") {
      return res.status(403).json({
        message: "Offer letter can only be issued after Admin approves the trial",
      });
    }

    // Prevent duplicate active offer letters
    const existingOffer = await OfferLetter.findOne({
      internId: intern._id,
      status: "Issued",
    });

    if (existingOffer) {
      return res.status(409).json({
        message: "An active offer letter already exists for this intern",
      });
    }

    const startDate = new Date(intern.startDate);

    let endDate = null;

    if (expectedEndDate) {
      endDate = new Date(expectedEndDate);

      if (isNaN(endDate.getTime())) {
        return res.status(400).json({
          message: "Invalid expected end date",
        });
      }

      if (endDate <= startDate) {
        return res.status(400).json({
          message: "Expected end date must be after start date",
        });
      }
    }

    const referenceNo = generateReferenceNo();

    const offerLetter = await OfferLetter.create({
      internId: intern._id,
      referenceNo,
      internName: intern.fullName,
      department: intern.department || "Not specified",
      internshipType: internshipType.trim(),
      startDate,
      expectedEndDate: endDate,
      internshipDuration: internshipDuration.trim(),
      terms: terms.trim(),
      authorizedSignatory: authorizedSignatory.trim(),
      status: "Issued",
      issuedBy: req.user._id,
    });

    // Record sensitive Admin action
    try {
      await AuditLog.create({
        actorId: req.user._id,
        action: "OFFER_LETTER_ISSUED",
        entityType: "OfferLetter",
        entityId: offerLetter._id,
        before: null,
        after: {
          referenceNo: offerLetter.referenceNo,
          internId: intern._id,
          status: offerLetter.status,
        },
        reason: "Offer letter issued after approved trial",
      });
    } catch (auditError) {
      await OfferLetter.findByIdAndDelete(offerLetter._id);
      throw auditError;
    }
    // Notify intern about issued offer letter
    try {
      await Notification.create({
        user: intern._id,
        title: "Offer Letter Issued 🎉",
        message: `Congratulations! Your offer letter has been issued successfully. Reference No: ${offerLetter.referenceNo}. You can now view and download your offer letter.`,
        type: "Offer Letter",
        link: "/offer-letters",
      });
    } catch (notificationError) {
      console.error(
        "OFFER LETTER NOTIFICATION ERROR:",
        notificationError
      );
    }
    res.status(201).json({
      message: "Offer letter issued successfully",
      offerLetter,
    });
  } catch (error) {
    console.error("Issue offer letter error:", error);

    res.status(500).json({
      message: "Failed to issue offer letter",
    });
  }
};

// GET ALL OFFER LETTERS - ADMIN
exports.getAllOfferLetters = async (req, res) => {
  try {
    const offerLetters = await OfferLetter.find()
      .populate("internId", "fullName email department")
      .populate("issuedBy", "fullName email")
      .populate("revokedBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json(offerLetters);
  } catch (error) {
    console.error("Get offer letters error:", error);

    res.status(500).json({
      message: "Failed to fetch offer letters",
    });
  }
};

// GET MY OFFER LETTERS - INTERN
exports.getMyOfferLetters = async (req, res) => {
  try {
    const offerLetters = await OfferLetter.find({
      internId: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json(offerLetters);
  } catch (error) {
    console.error("Get my offer letters error:", error);

    res.status(500).json({
      message: "Failed to fetch your offer letters",
    });
  }
};

// REVOKE OFFER LETTER - ADMIN
exports.revokeOfferLetter = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Revocation reason is required",
      });
    }

    const offerLetter = await OfferLetter.findById(req.params.id);

    if (!offerLetter) {
      return res.status(404).json({
        message: "Offer letter not found",
      });
    }

    if (offerLetter.status === "Revoked") {
      return res.status(400).json({
        message: "Offer letter is already revoked",
      });
    }

    const before = {
      status: offerLetter.status,
      revokeReason: offerLetter.revokeReason,
    };

    offerLetter.status = "Revoked";
    offerLetter.revokedAt = new Date();
    offerLetter.revokedBy = req.user._id;
    offerLetter.revokeReason = reason.trim();

    await offerLetter.save();

    try {
      await AuditLog.create({
        actorId: req.user._id,
        action: "OFFER_LETTER_REVOKED",
        entityType: "OfferLetter",
        entityId: offerLetter._id,
        before,
        after: {
          status: offerLetter.status,
          revokeReason: offerLetter.revokeReason,
        },
        reason: reason.trim(),
      });
    } catch (auditError) {
      offerLetter.status = before.status;
      offerLetter.revokedAt = null;
      offerLetter.revokedBy = null;
      offerLetter.revokeReason = before.revokeReason || "";

      await offerLetter.save();
      throw auditError;
    }

    res.status(200).json({
      message: "Offer letter revoked successfully",
      offerLetter,
    });
  } catch (error) {
    console.error("Revoke offer letter error:", error);

    res.status(500).json({
      message: "Failed to revoke offer letter",
    });
  }
};

// DOWNLOAD OFFER LETTER PDF - ADMIN / OWNER INTERN
exports.downloadOfferLetter = async (req, res) => {
  try {
    const offerLetter = await OfferLetter.findById(req.params.id);

    if (!offerLetter) {
      return res.status(404).json({
        message: "Offer letter not found",
      });
    }

    // Only Admin or the offer letter owner can download
    if (
      req.user.role !== "Admin" &&
      offerLetter.internId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (offerLetter.status !== "Issued") {
      return res.status(400).json({
        message: "This offer letter has been revoked",
      });
    }

    const pdfBuffer = await generateOfferLetter(offerLetter);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${offerLetter.referenceNo}.pdf`
    );

    res.send(pdfBuffer);
  } catch (error) {
    console.error("Download offer letter error:", error);

    res.status(500).json({
      message: "Failed to download offer letter",
    });
  }
};
