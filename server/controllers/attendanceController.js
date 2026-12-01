const Attendance = require("../models/Attendance");

// Get current date in India (YYYY-MM-DD)
const getIndiaDateKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// Clock In
const clockIn = async (req, res) => {
  try {
    const internId = req.user._id;
    const dateKey = getIndiaDateKey();

    const existing = await Attendance.findOne({ internId, dateKey });

    if (existing) {
      return res.status(400).json({
        message: "Attendance already exists for today.",
      });
    }

    const attendance = await Attendance.create({
      internId,
      dateKey,
      clockInAt: new Date(),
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
    attendance.status = "Present";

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
      .populate("internId", "name email")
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

    // Validate correction reason
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Correction reason is required.",
      });
    }

    // Validate status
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

    // Find attendance record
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

    // Apply new values
    if (clockInAt !== undefined) {
      attendance.clockInAt = clockInAt
        ? new Date(clockInAt)
        : null;
    }

    if (clockOutAt !== undefined) {
      attendance.clockOutAt = clockOutAt
        ? new Date(clockOutAt)
        : null;
    }

    if (status !== undefined) {
      attendance.status = status;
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

    // Recalculate duration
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