const logAudit = require("../utils/auditLogger");
const Settings = require("../models/Settings");
const Attendance = require("../models/Attendance");
const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");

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

// Get attendance rules from Admin Settings
const getAttendanceRules = async () => {
  const settings = await Settings.findOne({ key: "global" });

  const reportingTime = settings?.attendance?.reportingTime || "10:00";
  const gracePeriodMinutes =
    settings?.attendance?.gracePeriodMinutes ?? 0;
  const markLateAfterGracePeriod =
    settings?.attendance?.markLateAfterGracePeriod ?? true;

  const [hours, minutes] = reportingTime.split(":").map(Number);

  return {
    reportingMinutes: hours * 60 + minutes,
    gracePeriodMinutes,
    markLateAfterGracePeriod,
  };
};

// Check whether clock-in is late
const isLateClockIn = async (clockInAt) => {
  const rules = await getAttendanceRules();

  if (!rules.markLateAfterGracePeriod) {
    return false;
  }

  const currentMinutes = getIndiaMinutes(clockInAt);

  return (
    currentMinutes >
    rules.reportingMinutes + rules.gracePeriodMinutes
  );
};

// Clock In
const clockIn = async (req, res) => {
  try {
    const internId = req.user._id;
    const dateKey = getIndiaDateKey();
    const clockInAt = new Date();

    const existing = await Attendance.findOne({ internId, dateKey });

    if (existing) {
      return res.status(400).json({
        message: "Attendance already exists for today.",
      });
    }

    const late = await isLateClockIn(clockInAt);

    const attendance = await Attendance.create({
      internId,
      dateKey,
      clockInAt,
      status: late ? "Late" : "Incomplete",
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

    const attendance = await Attendance.findOne({ internId, dateKey });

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
      Math.floor((clockOutAt - attendance.clockInAt) / (1000 * 60))
    );

    attendance.clockOutAt = clockOutAt;
    attendance.durationMinutes = durationMinutes;

    const late = await isLateClockIn(attendance.clockInAt);
    attendance.status = late ? "Late" : "Present";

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

    const records = await Attendance.find({ internId }).sort({
      dateKey: -1,
    });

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

// Export Attendance to Excel (Admin)
const exportAttendanceExcel = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("internId", "fullName email")
      .sort({ dateKey: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Attendance Report");

    worksheet.columns = [
      { header: "Intern Name", key: "internName", width: 25 },
      { header: "Email", key: "email", width: 30 },
      { header: "Date", key: "date", width: 18 },
      { header: "Clock In", key: "clockIn", width: 22 },
      { header: "Clock Out", key: "clockOut", width: 22 },
      { header: "Duration (Minutes)", key: "duration", width: 22 },
      { header: "Status", key: "status", width: 18 },
    ];

    records.forEach((record) => {
      worksheet.addRow({
        internName: record.internId?.fullName || "N/A",
        email: record.internId?.email || "N/A",
        date: record.dateKey || "N/A",
        clockIn: record.clockInAt
          ? new Date(record.clockInAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })
          : "Not recorded",
        clockOut: record.clockOutAt
          ? new Date(record.clockOutAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })
          : "Not recorded",
        duration: record.durationMinutes ?? 0,
        status: record.status || "N/A",
      });
    });

    worksheet.getRow(1).font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
    };

    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF4F46E5" },
    };

    worksheet.getRow(1).alignment = {
      vertical: "middle",
      horizontal: "center",
    };

    worksheet.getRow(1).height = 25;

    worksheet.autoFilter = {
      from: "A1",
      to: "G1",
    };

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.eachCell((cell) => {
          cell.alignment = { vertical: "middle" };
          cell.border = {
            bottom: {
              style: "thin",
              color: { argb: "FFE5E7EB" },
            },
          };
        });
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Attendance_Report.xlsx"'
    );

    res.send(Buffer.from(buffer));
  } catch (error) {
    console.error("EXPORT ATTENDANCE EXCEL ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to export attendance Excel file.",
      error: error.message,
    });
  }
};

// Export Attendance to PDF (Admin)
const exportAttendancePDF = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("internId", "fullName email")
      .sort({ dateKey: -1 });

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: {
        top: 40,
        bottom: 40,
        left: 30,
        right: 30,
      },
      bufferPages: true,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Attendance_Report.pdf"'
    );

    doc.pipe(res);

    const columns = [
      { title: "Intern", x: 30, width: 115 },
      { title: "Email", x: 145, width: 155 },
      { title: "Date", x: 300, width: 75 },
      { title: "Clock In", x: 375, width: 85 },
      { title: "Clock Out", x: 460, width: 85 },
      { title: "Duration", x: 545, width: 80 },
      { title: "Status", x: 625, width: 105 },
    ];

    const pageBottom = 520;
    const rowHeight = 25;

    const drawHeader = () => {
      doc.fontSize(18).font("Helvetica-Bold")
        .fillColor("#3730A3")
        .text("VIRELEO", 30, 30);

      doc.fontSize(10).font("Helvetica")
        .fillColor("#64748b")
        .text("Intern Attendance Report", 30, 55);

      doc.fontSize(9)
        .text(`Generated: ${new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        })}`, 30, 72);

      doc.rect(30, 95, 700, 24).fill("#4F46E5");

      columns.forEach((column) => {
        doc.font("Helvetica-Bold")
          .fontSize(8)
          .fillColor("#FFFFFF")
          .text(column.title, column.x + 4, 103, {
            width: column.width - 8,
            lineBreak: false,
          });
      });
    };

    const drawRow = (record, y) => {
      const values = [
        record.internId?.fullName || "N/A",
        record.internId?.email || "N/A",
        record.dateKey || "N/A",
        record.clockInAt
          ? new Date(record.clockInAt).toLocaleTimeString("en-IN", {
              timeZone: "Asia/Kolkata",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "--",
        record.clockOutAt
          ? new Date(record.clockOutAt).toLocaleTimeString("en-IN", {
              timeZone: "Asia/Kolkata",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "--",
        `${Math.floor((record.durationMinutes || 0) / 60)}h ${(record.durationMinutes || 0) % 60}m`,
        record.status || "N/A",
      ];

      doc.rect(30, y - 4, 700, rowHeight)
        .fill(y % 2 === 0 ? "#F8FAFC" : "#FFFFFF");

      values.forEach((value, index) => {
        doc.font("Helvetica")
          .fontSize(7)
          .fillColor("#334155")
          .text(String(value), columns[index].x + 4, y + 3, {
            width: columns[index].width - 8,
            height: 16,
            ellipsis: true,
            lineBreak: false,
          });
      });

      doc.strokeColor("#E2E8F0")
        .moveTo(30, y + 21)
        .lineTo(730, y + 21)
        .stroke();
    };

    drawHeader();

    let y = 125;

    if (records.length === 0) {
      doc.fontSize(11)
        .fillColor("#64748b")
        .text("No attendance records available.", 30, y + 10);
    } else {
      records.forEach((record) => {
        if (y + rowHeight > pageBottom) {
          doc.addPage();
          drawHeader();
          y = 125;
        }

        drawRow(record, y);
        y += rowHeight;
      });
    }

    const range = doc.bufferedPageRange();

    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);

      doc.fontSize(8)
        .fillColor("#64748b")
        .text(
          `Page ${i + 1} of ${range.count}`,
          650,
          555,
          { align: "right", width: 80 }
        );
    }

    doc.end();
  } catch (error) {
    console.error("EXPORT ATTENDANCE PDF ERROR:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Failed to export attendance PDF file.",
        error: error.message,
      });
    }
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

    const oldValues = {
      clockInAt: attendance.clockInAt,
      clockOutAt: attendance.clockOutAt,
      status: attendance.status,
      durationMinutes: attendance.durationMinutes,
    };

    if (clockInAt !== undefined) {
      attendance.clockInAt = clockInAt ? new Date(clockInAt) : null;
    }

    if (clockOutAt !== undefined) {
      attendance.clockOutAt = clockOutAt ? new Date(clockOutAt) : null;
    }

    if (attendance.clockInAt && isNaN(attendance.clockInAt.getTime())) {
      return res.status(400).json({
        message: "Invalid clock-in time.",
      });
    }

    if (attendance.clockOutAt && isNaN(attendance.clockOutAt.getTime())) {
      return res.status(400).json({
        message: "Invalid clock-out time.",
      });
    }

    if (
      attendance.clockInAt &&
      attendance.clockOutAt &&
      attendance.clockOutAt <= attendance.clockInAt
    ) {
      return res.status(400).json({
        message: "Clock-out must be after clock-in.",
      });
    }

    if (attendance.clockInAt && attendance.clockOutAt) {
      attendance.durationMinutes = Math.max(
        0,
        Math.floor(
          (attendance.clockOutAt - attendance.clockInAt) / (1000 * 60)
        )
      );
    } else {
      attendance.durationMinutes = 0;
    }

    if (status !== undefined) {
      attendance.status = status;
    } else if (attendance.clockInAt && attendance.clockOutAt) {
      const late = await isLateClockIn(attendance.clockInAt);
      attendance.status = late ? "Late" : "Present";
    } else if (attendance.clockInAt) {
      const late = await isLateClockIn(attendance.clockInAt);
      attendance.status = late ? "Late" : "Incomplete";
    } else {
      attendance.status = "Incomplete";
    }

    const newValues = {
      clockInAt: attendance.clockInAt,
      clockOutAt: attendance.clockOutAt,
      status: attendance.status,
      durationMinutes: attendance.durationMinutes,
    };

    attendance.correctionHistory.push({
      correctedBy: req.user._id,
      reason: reason.trim(),
      oldValues,
      newValues,
      correctedAt: new Date(),
    });

  await attendance.save();

// Create Audit Log
await logAudit({
  actorId: req.user._id,
  action: "CORRECT_ATTENDANCE",
  entityType: "Attendance",
  entityId: attendance._id,
  before: oldValues,
  after: newValues,
  reason: reason.trim(),
});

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
  exportAttendanceExcel,
  exportAttendancePDF,
};
