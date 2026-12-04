const Notification = require("../models/Notification");
const crypto = require("crypto");
const Certificate = require("../models/Certificate");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const generateCertificate = require("../utils/generateCertificate");

// Generate unique certificate ID
const generateCertificateId = () => {
  return `VIR-${new Date().getFullYear()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
};

// ISSUE CERTIFICATE - ADMIN
exports.issueCertificate = async (req, res) => {
  try {
    const {
      internId,
      startDate,
      endDate,
      skillsSummary,
      authorizedSignatory,
    } = req.body;

    if (!internId || !startDate || !endDate || !authorizedSignatory?.trim()) {
      return res.status(400).json({
        message: "Intern, dates and authorized signatory are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Invalid dates",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        message: "End date must be after start date",
      });
    }

    const intern = await User.findById(internId);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        message: "Intern not found",
      });
    }

    // Intern must have an active account
    if (intern.accountStatus !== "Active") {
      return res.status(400).json({
        message: "Only active interns can receive certificates",
      });
    }

    // FINAL COMPLETION APPROVAL CHECK
    if (
      intern.internshipStatus !== "Completed" ||
      intern.completionApproved !== true ||
      !intern.completionDate
    ) {
      return res.status(403).json({
        message:
          "Certificate can only be issued after internship completion and final admin approval",
      });
    }

    // Verify dates against approved internship record
    const formatDate = (date) =>
      new Date(date).toISOString().split("T")[0];

    if (
      !intern.startDate ||
      formatDate(start) !== formatDate(intern.startDate)
    ) {
      return res.status(400).json({
        message:
          "Certificate start date must match the intern's registered start date",
      });
    }

    if (formatDate(end) !== formatDate(intern.completionDate)) {
      return res.status(400).json({
        message:
          "Certificate end date must match the approved completion date",
      });
    }

    // Prevent duplicate active certificates
    const existing = await Certificate.findOne({
      intern: internId,
      status: "Issued",
    });

    if (existing) {
      return res.status(409).json({
        message: "Active certificate already exists",
      });
    }

    // Create certificate
    const certificate = await Certificate.create({
      intern: intern._id,
      certificateId: generateCertificateId(),
      internName: intern.fullName,
      department: intern.department || "",
      startDate: start,
      endDate: end,
      skillsSummary: skillsSummary || "",
      status: "Issued",
      issuedBy: req.user._id,
      authorizedSignatory: authorizedSignatory.trim(),
    });

    // SAVE AUDIT LOG
    try {
      await AuditLog.create({
        actorId: req.user._id,
        action: "CERTIFICATE_ISSUED",
        entityType: "Certificate",
        entityId: certificate._id,
        before: null,
        after: {
          certificateId: certificate.certificateId,
          internId: intern._id,
          internName: certificate.internName,
          department: certificate.department,
          status: certificate.status,
          startDate: certificate.startDate,
          endDate: certificate.endDate,
        },
        reason: "Certificate issued after final internship approval",
      });
    } catch (auditError) {
      console.error("Certificate issue audit log error:", auditError);
      return res.status(500).json({
        message:
          "Certificate was created, but audit logging failed. Contact administrator.",
      });
    }
    // Notify intern about certificate issuance
    try {
      await Notification.create({
        user: intern._id,
        title: "Certificate Issued 🎓",
        message: `Congratulations! Your internship certificate has been issued successfully. Certificate ID: ${certificate.certificateId}. You can now view and download your certificate.`,
        type: "Certificate",
        link: "/certificates",
      });
    } catch (notificationError) {
      console.error(
        "CERTIFICATE NOTIFICATION ERROR:",
        notificationError
      );
    }
    return res.status(201).json({
      message: "Certificate issued successfully",
      certificate,
    });
  } catch (error) {
    console.error("Issue certificate error:", error);

    return res.status(500).json({
      message: "Failed to issue certificate",
    });
  }
};

// GET ALL CERTIFICATES - ADMIN
exports.getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate("intern", "fullName email department")
      .populate("issuedBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json(certificates);
  } catch (error) {
    console.error("Get certificates error:", error);

    return res.status(500).json({
      message: "Failed to fetch certificates",
    });
  }
};

// GET MY CERTIFICATES - INTERN
exports.getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      intern: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json(certificates);
  } catch (error) {
    console.error("Get my certificates error:", error);

    return res.status(500).json({
      message: "Failed to fetch certificates",
    });
  }
};

// REVOKE CERTIFICATE - ADMIN

// REVOKE CERTIFICATE - ADMIN
exports.revokeCertificate = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Revocation reason is required",
      });
    }

    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found",
      });
    }

    if (certificate.status === "Revoked") {
      return res.status(400).json({
        message: "Certificate is already revoked",
      });
    }

    // Capture previous state
    const beforeData = {
      certificateId: certificate.certificateId,
      status: certificate.status,
      revokeReason: certificate.revokeReason || "",
    };

    const revokedAt = new Date();

    // Update only required fields
    const updatedCertificate = await Certificate.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: "Revoked",
          revokedAt,
          revokeReason: reason.trim(),
          revokedBy: req.user._id,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Save audit log
    try {
      await AuditLog.create({
        actorId: req.user._id,
        action: "CERTIFICATE_REVOKED",
        entityType: "Certificate",
        entityId: updatedCertificate._id,
        before: beforeData,
        after: {
          certificateId: updatedCertificate.certificateId,
          status: updatedCertificate.status,
          revokedAt: updatedCertificate.revokedAt,
          revokedBy: updatedCertificate.revokedBy,
          revokeReason: updatedCertificate.revokeReason,
        },
        reason: reason.trim(),
      });
    } catch (auditError) {
      console.error("Certificate revoke audit log error:", auditError);

      return res.status(500).json({
        message:
          "Certificate was revoked, but audit logging failed. Contact administrator.",
      });
    }

    return res.status(200).json({
      message: "Certificate revoked successfully",
      certificate: updatedCertificate,
    });
  } catch (error) {
    console.error("Revoke certificate error:", error);

    return res.status(500).json({
      message: "Failed to revoke certificate",
    });
  }
};


// DOWNLOAD CERTIFICATE PDF
exports.downloadCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found",
      });
    }

    // Only Admin or certificate owner can download
    if (
      req.user.role !== "Admin" &&
      certificate.intern.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (certificate.status !== "Issued") {
      return res.status(400).json({
        message: "This certificate has been revoked",
      });
    }

    const pdfBuffer = await generateCertificate(certificate);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${certificate.certificateId}.pdf`
    );

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("Download certificate error:", error);

    return res.status(500).json({
      message: "Failed to download certificate",
    });
  }
};

// PUBLIC CERTIFICATE VERIFICATION
exports.verifyCertificate = async (req, res) => {
  try {
    const certificateId = req.params.certificateId.trim().toUpperCase();

    const certificate = await Certificate.findOne({
      certificateId,
    });

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        status: "Invalid",
        message: "Certificate not found",
      });
    }

    if (certificate.status === "Revoked") {
      return res.status(200).json({
        valid: false,
        status: "Revoked",
        certificateId: certificate.certificateId,
        message: "This certificate has been revoked.",
      });
    }

    return res.status(200).json({
      valid: true,
      status: "Issued",
      certificateId: certificate.certificateId,
      internName: certificate.internName,
      department: certificate.department,
      issueDate: certificate.issueDate,
      message: "Certificate is valid.",
    });
  } catch (error) {
    console.error("Verify certificate error:", error);

    return res.status(500).json({
      message: "Certificate verification failed.",
    });
  }
};
