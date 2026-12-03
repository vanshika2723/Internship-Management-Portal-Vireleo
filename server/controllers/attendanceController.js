
const Attendance = require("../models/Attendance");

// Daily reporting time: 10:00 AM IST
const REPORTING_HOUR = 10;
const REPORTING_MINUTE = 0;

// Get current date in India (YYYY-MM-DD)
const getIndiaDateKey = (date = new Date()) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

// Get time in India as minutes from midnight
const getIndiaMinutes = (date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const hour = Number(parts.find((p) => p.type === "hour").value);
  const minute = Number(parts.find((p) => p.type === "minute").value);

  return hour * 60 + minute;
};

// Check whether clock-in is late
const isLateClockIn = (clockInAt) => {
  const clockInMinutes = getIndiaMinutes(clockInAt);
  const reportingMinutes =
    REPORTING_HOUR * 60 + REPORTING_MINUTE;

  return clockInMinutes > reportingMinutes;
};

// Clock In
const clockIn = async (req, res) => {
  try {
    const internId = req.user._id;
    const dateKey = getIndiaDateKey();
    const clockInAt = new Date();

    const existing = await Attendance.findOne({
      internId,
      dateKey,
    });

    if (existing) {
      return res.status(400).json({
        message: "Attendance already exists for today.",
      });
    }

    const attendance = await Attendance.create({
      internId,
      dateKey,
      clockInAt,
      status: "Incomplete",
    });

    res.status(201).json({
      message: "Clock-in successful!",
      attendance,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Attendance already exists for today.",
      });
    }

    console.error("CLOCK IN ERROR:", error);

    res.status(500).json({
      message: "Clock-in failed.",
      error: error.message,
    });
  }
};

// Clock Out
const clockOut = async (req, res) => {
  try {
    const internId = req.user._id;
    const dateKey = getIndiaDateKey();

    const attendance = await Attendance.findOne({
      internId,
      dateKey,
    });

    if (!attendance || !attendance.clockInAt) {
      return res.status(400).json({
        message: "Please clock in first.",
      });
    }

    if (attendance.clockOutAt) {
      return res.status(400).json({
        message: "You have already clocked out today.",
      });
    }

    const clockOutAt = new Date();

    const durationMinutes = Math.max(
      0,
      Math.floor(
        (clockOutAt - attendance.clockInAt) / (1000 * 60)
      )
    );

    attendance.clockOutAt = clockOutAt;
    attendance.durationMinutes = durationMinutes;

    // Automatically calculate Present or Late
    attendance.status = isLateClockIn(attendance.clockInAt)
      ? "Late"
      : "Present";

    await attendance.save();

    res.json({
      message: "Clock-out successful!",
      attendance,
    });
  } catch (error) {
    console.error("CLOCK OUT ERROR:", error);

    res.status(500).json({
      message: "Clock-out failed.",
      error: error.message,
    });
  }
};

// Get My Attendance History
const getMyAttendance = async (req, res) => {
  try {
    const internId = req.user._id;

    const records = await Attendance.find({ internId })
      .sort({ dateKey: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance.",
      error: error.message,
    });
  }
};

// Get All Attendance (Admin)
const getAllAttendance = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("internId", "fullName email")
      .sort({ dateKey: -1 });

    res.json({
      success: true,
      attendance: records,
    });
  } catch (error) {
    console.error("GET ALL ATTENDANCE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records.",
      error: error.message,
    });
  }
};

// Admin Attendance Correction
const correctAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { clockInAt, clockOutAt, status, reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Correction reason is required.",
      });
    }

    const allowedStatuses = [
      "Present",
      "Late",
      "Incomplete",
      "Absent",
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid attendance status.",
      });
    }

    const attendance = await Attendance.findById(id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found.",
      });
    }

    // Store old values
    const oldValues = {
      clockInAt: attendance.clockInAt,
      clockOutAt: attendance.clockOutAt,
      status: attendance.status,
      durationMinutes: attendance.durationMinutes,
    };

    // Apply corrected clock-in time
    if (clockInAt !== undefined) {
      attendance.clockInAt = clockInAt
        ? new Date(clockInAt)
        : null;
    }

    // Apply corrected clock-out time
    if (clockOutAt !== undefined) {
      attendance.clockOutAt = clockOutAt
        ? new Date(clockOutAt)
        : null;
    }

    // Validate dates
    if (
      attendance.clockInAt &&
      isNaN(attendance.clockInAt.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid clock-in time.",
      });
    }

    if (
      attendance.clockOutAt &&
      isNaN(attendance.clockOutAt.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid clock-out time.",
      });
    }

    // Clock-out must be after clock-in
    if (
      attendance.clockInAt &&
      attendance.clockOutAt &&
      attendance.clockOutAt <= attendance.clockInAt
    ) {
      return res.status(400).json({
        message: "Clock-out must be after clock-in.",
      });
    }

    // Recalculate working duration
    if (attendance.clockInAt && attendance.clockOutAt) {
      attendance.durationMinutes = Math.max(
        0,
        Math.floor(
          (attendance.clockOutAt - attendance.clockInAt) /
            (1000 * 60)
        )
      );
    } else {
      attendance.durationMinutes = 0;
    }

    // Apply manual status or calculate automatically
    if (status !== undefined) {
      attendance.status = status;
    } else if (
      attendance.clockInAt &&
      attendance.clockOutAt
    ) {
      attendance.status = isLateClockIn(attendance.clockInAt)
        ? "Late"
        : "Present";
    } else {
      attendance.status = "Incomplete";
    }

    // Store new values
    const newValues = {
      clockInAt: attendance.clockInAt,
      clockOutAt: attendance.clockOutAt,
      status: attendance.status,
      durationMinutes: attendance.durationMinutes,
    };

    // Add correction history
    attendance.correctionHistory.push({
      correctedBy: req.user._id,
      reason: reason.trim(),
      oldValues,
      newValues,
      correctedAt: new Date(),
    });

    await attendance.save();

    res.json({
      success: true,
      message: "Attendance corrected successfully.",
      attendance,
    });
  } catch (error) {
    console.error("ATTENDANCE CORRECTION ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Attendance correction failed.",
      error: error.message,
    });
  }
};

module.exports = {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  correctAttendance,
};
