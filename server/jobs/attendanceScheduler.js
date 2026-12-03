const Holiday = require("../models/Holiday");
const cron = require("node-cron");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const Leave = require("../models/Leave");

// Get today's date in Indian timezone
const getIndiaDateKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// Convert date key into IST day boundaries
const getIndiaDayRange = (dateKey) => {
  const startOfDay = new Date(`${dateKey}T00:00:00+05:30`);
  const endOfDay = new Date(startOfDay.getTime() + 86400000 - 1);

  return { startOfDay, endOfDay };
};

// Mark eligible interns Absent
const markAbsentAttendance = async (targetDateKey = getIndiaDateKey()) => {
  try {
    const dateKey = targetDateKey;
    const { startOfDay, endOfDay } = getIndiaDayRange(dateKey);
// Check whether the date is an official holiday
const holiday = await Holiday.findOne({
  date: new Date(`${dateKey}T00:00:00.000Z`),
});

if (holiday) {
  console.log(
    `Absent marking skipped for ${dateKey}: ${holiday.title}`
  );
  return;
}
    // Find active interns whose internship has started
    const interns = await User.find({
      role: "Intern",
      accountStatus: "Active",
      internshipStatus: { $in: ["Ongoing", "Extended"] },
      startDate: { $lte: endOfDay },
      $or: [
        { expectedEndDate: null },
        { expectedEndDate: { $gte: startOfDay } },
      ],
    }).select("_id");

    if (!interns.length) {
      console.log("No eligible interns found for absent marking.");
      return;
    }

    // Find interns who have approved leave for this date
    const approvedLeaves = await Leave.find({
      status: "Approved",
      startDate: { $lte: endOfDay },
      endDate: { $gte: startOfDay },
      internId: { $in: interns.map((intern) => intern._id) },
    }).select("internId");

    const leaveInternIds = new Set(
      approvedLeaves.map((leave) => leave.internId.toString())
    );

    let markedCount = 0;

    for (const intern of interns) {
      // Skip approved leave
      if (leaveInternIds.has(intern._id.toString())) {
        continue;
      }

      // Create Absent record only if no attendance exists
      const result = await Attendance.updateOne(
        {
          internId: intern._id,
          dateKey,
        },
        {
          $setOnInsert: {
            internId: intern._id,
            dateKey,
            clockInAt: null,
            clockOutAt: null,
            durationMinutes: 0,
            status: "Absent",
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        markedCount++;
      }
    }

    console.log(
      `Absent marking completed for ${dateKey}. New records: ${markedCount}`
    );
  } catch (error) {
    console.error("AUTOMATIC ABSENT MARKING ERROR:", error);
  }
};

// Run every weekday at 11:59 PM IST
const startAttendanceScheduler = () => {
  cron.schedule(
    "59 23 * * 1-5",
    () => {
      markAbsentAttendance();
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Attendance scheduler started successfully.");
};

module.exports = {
  startAttendanceScheduler,
  markAbsentAttendance,
};
