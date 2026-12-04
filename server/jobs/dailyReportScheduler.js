
const cron = require("node-cron");

const User = require("../models/User");
const DailyReport = require("../models/DailyReport");
const Notification = require("../models/Notification");
const Holiday = require("../models/Holiday");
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

// Get IST day boundaries
const getIndiaDayRange = (dateKey) => {
  const startOfDay = new Date(`${dateKey}T00:00:00+05:30`);
  const endOfDay = new Date(startOfDay.getTime() + 86400000 - 1);

  return { startOfDay, endOfDay };
};

// Send reminders to interns with missing daily reports
const sendDailyReportReminders = async (
  targetDateKey = getIndiaDateKey()
) => {
  try {
    const dateKey = targetDateKey;
    const { startOfDay, endOfDay } = getIndiaDayRange(dateKey);

    // Skip official holidays
    const holiday = await Holiday.findOne({
      date: new Date(`${dateKey}T00:00:00.000Z`),
    });

    if (holiday) {
      console.log(
        `Daily report reminders skipped for ${dateKey}: ${holiday.title}`
      );
      return;
    }

    // Find eligible active interns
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
      console.log("No eligible interns found for daily reminders.");
      return;
    }

    const internIds = interns.map((intern) => intern._id);

    // Find interns who already submitted today's report
    const submittedReports = await DailyReport.find({
      internId: { $in: internIds },
      dateKey,
    }).select("internId");

    const submittedInternIds = new Set(
      submittedReports.map((report) => report.internId.toString())
    );

    // Find interns with approved leave
    const approvedLeaves = await Leave.find({
      status: "Approved",
      startDate: { $lte: endOfDay },
      endDate: { $gte: startOfDay },
      internId: { $in: internIds },
    }).select("internId");

    const leaveInternIds = new Set(
      approvedLeaves.map((leave) => leave.internId.toString())
    );

    let reminderCount = 0;

    for (const intern of interns) {
      const internId = intern._id.toString();

      // Skip interns who submitted their report
      if (submittedInternIds.has(internId)) {
        continue;
      }

      // Skip interns on approved leave
      if (leaveInternIds.has(internId)) {
        continue;
      }

      // Avoid duplicate reminders for the same day
      const existingNotification = await Notification.findOne({
        user: intern._id,
        type: "Daily Report",
        title: "Daily Report Reminder",
        createdAt: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });

      if (existingNotification) {
        continue;
      }

      await Notification.create({
        user: intern._id,
        title: "Daily Report Reminder",
        message:
          "Your daily report is still pending. Please submit today's report.",
        type: "Daily Report",
        link: "/daily-reports",
      });

      reminderCount++;
    }

    console.log(
      `Daily report reminders completed for ${dateKey}. Sent: ${reminderCount}`
    );
  } catch (error) {
    console.error("DAILY REPORT REMINDER ERROR:", error);
  }
};

// Run every weekday at 8:00 PM IST
const startDailyReportScheduler = () => {
  cron.schedule(
    "0 20 * * 1-5",
    () => {
      sendDailyReportReminders();
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Daily report reminder scheduler started successfully.");
};

module.exports = {
  startDailyReportScheduler,
  sendDailyReportReminders,
};
