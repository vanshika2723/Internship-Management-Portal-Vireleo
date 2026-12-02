const AttendanceCorrection = require("../models/AttendanceCorrection");
const Attendance = require("../models/Attendance");

// Intern submits correction request
const createCorrectionRequest = async (req, res) => {
  try {
    const {
      attendanceId,
      correctionType,
      requestedClockIn,
      requestedClockOut,
      reason,
    } = req.body;

    if (!attendanceId || !correctionType || !reason) {
      return res.status(400).json({
        message: "Attendance ID, correction type and reason are required.",
      });
    }

    const allowedTypes = [
      "Missing Clock-In",
      "Missing Clock-Out",
      "Incorrect Time",
    ];

    if (!allowedTypes.includes(correctionType)) {
      return res.status(400).json({
        message: "Invalid correction type.",
      });
    }

    const attendance = await Attendance.findOne({
      _id: attendanceId,
      internId: req.user.id,
    });

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found.",
      });
    }

    // Check for an existing pending correction
    const existingRequest = await AttendanceCorrection.findOne({
      attendanceId,
      internId: req.user.id,
      status: "Pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "A pending correction request already exists for this attendance.",
      });
    }

    if (
      correctionType === "Missing Clock-In" &&
      !requestedClockIn
    ) {
      return res.status(400).json({
        message: "Requested clock-in time is required.",
      });
    }

    if (
      correctionType === "Missing Clock-Out" &&
      !requestedClockOut
    ) {
      return res.status(400).json({
        message: "Requested clock-out time is required.",
      });
    }

    if (
      correctionType === "Incorrect Time" &&
      !requestedClockIn &&
      !requestedClockOut
    ) {
      return res.status(400).json({
        message: "At least one corrected time is required.",
      });
    }

    const correction = await AttendanceCorrection.create({
      internId: req.user.id,
      attendanceId: attendance._id,
      correctionType,
      attendanceDate: new Date(attendance.dateKey),
      originalClockIn: attendance.clockInAt,
      originalClockOut: attendance.clockOutAt,
      requestedClockIn: requestedClockIn || null,
      requestedClockOut: requestedClockOut || null,
      reason,
      status: "Pending",
    });

    return res.status(201).json({
      message: "Attendance correction request submitted successfully.",
      correction,
    });
  } catch (error) {
    console.error("Create correction error:", error);

    return res.status(500).json({
      message: "Server error while submitting correction request.",
    });
  }
};


// Intern views own correction requests
const getMyCorrectionRequests = async (req, res) => {
  try {
    const requests = await AttendanceCorrection.find({
      internId: req.user.id,
    })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json(requests);
  } catch (error) {
    console.error("Get my correction requests error:", error);

    return res.status(500).json({
      message: "Server error while fetching correction requests.",
    });
  }
};


// Admin views all correction requests
const getAllCorrectionRequests = async (req, res) => {
  try {
    const requests = await AttendanceCorrection.find()
      .populate("internId", "name email")
      .populate("reviewedBy", "name email")
      .populate("attendanceId")
      .sort({ createdAt: -1 });

    return res.status(200).json(requests);
  } catch (error) {
    console.error("Get all correction requests error:", error);

    return res.status(500).json({
      message: "Server error while fetching correction requests.",
    });
  }
};


// Admin approves or rejects correction request
const reviewCorrectionRequest = async (req, res) => {
  try {
    const { status, adminComment } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected.",
      });
    }

    if (status === "Rejected" && !adminComment?.trim()) {
      return res.status(400).json({
        message: "A comment is required when rejecting a request.",
      });
    }

    const correction = await AttendanceCorrection.findById(
      req.params.id
    );

    if (!correction) {
      return res.status(404).json({
        message: "Correction request not found.",
      });
    }

    if (correction.status !== "Pending") {
      return res.status(400).json({
        message: "This request has already been reviewed.",
      });
    }

    // Fetch attendance record
    const attendance = await Attendance.findById(
      correction.attendanceId
    );

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found.",
      });
    }

    // Apply changes only if approved
    if (status === "Approved") {
      const oldValues = {
        clockInAt: attendance.clockInAt,
        clockOutAt: attendance.clockOutAt,
        status: attendance.status,
        durationMinutes: attendance.durationMinutes,
      };

      if (correction.requestedClockIn) {
        attendance.clockInAt = correction.requestedClockIn;
      }

      if (correction.requestedClockOut) {
        attendance.clockOutAt = correction.requestedClockOut;
      }

      // Recalculate duration when both times exist
      if (attendance.clockInAt && attendance.clockOutAt) {
        const duration =
          new Date(attendance.clockOutAt) -
          new Date(attendance.clockInAt);

        if (duration < 0) {
          return res.status(400).json({
            message: "Clock-out cannot be earlier than clock-in.",
          });
        }

        attendance.durationMinutes = Math.floor(
          duration / (1000 * 60)
        );

        attendance.status = "Present";
      } else {
        attendance.durationMinutes = 0;
        attendance.status = "Incomplete";
      }

      const newValues = {
        clockInAt: attendance.clockInAt,
        clockOutAt: attendance.clockOutAt,
        status: attendance.status,
        durationMinutes: attendance.durationMinutes,
      };

      // Store permanent correction history
      attendance.correctionHistory.push({
        correctedBy: req.user.id,
        reason: correction.reason,
        oldValues,
        newValues,
        correctedAt: new Date(),
      });

      await attendance.save();
    }

    // Update correction request
    correction.status = status;
    correction.adminComment = adminComment || "";
    correction.reviewedBy = req.user.id;
    correction.reviewedAt = new Date();

    correction.auditHistory.push({
      action: status,
      performedBy: req.user.id,
      details: adminComment || `Request ${status.toLowerCase()}`,
      performedAt: new Date(),
    });

    await correction.save();

    return res.status(200).json({
      message: `Correction request ${status.toLowerCase()} successfully.`,
      correction,
    });
  } catch (error) {
    console.error("Review correction error:", error);

    return res.status(500).json({
      message: "Server error while reviewing correction request.",
    });
  }
};


module.exports = {
  createCorrectionRequest,
  getMyCorrectionRequests,
  getAllCorrectionRequests,
  reviewCorrectionRequest,
};