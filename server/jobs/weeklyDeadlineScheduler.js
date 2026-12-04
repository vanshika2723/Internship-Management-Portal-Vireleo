
const cron = require("node-cron");

const User = require("../models/User");
const WeeklyTask = require("../models/WeeklyTask");
const WeeklyProgress = require("../models/WeeklyProgress");
const TaskSubmission = require("../models/TaskSubmission");
const Notification = require("../models/Notification");
const Leave = require("../models/Leave");

const TIMEZONE = "Asia/Kolkata";

// Get current date in India
const getIndiaDateKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// Get date boundaries
const getDayRange = (dateKey) => {
  const start = new Date(`${dateKey}T00:00:00.000+05:30`);
  const end = new Date(`${dateKey}T23:59:59.999+05:30`);

  return { start, end };
};

// Check approved weekly requirement exemption
const hasWeeklyRequirementExemption = async (
  internId,
  weeklyTask
) => {
  if (!weeklyTask.startDate || !weeklyTask.endDate) {
    return false;
  }

  const leave = await Leave.findOne({
    internId,
    status: "Approved",
    weeklyRequirementExemption: true,
    startDate: { $lte: new Date(weeklyTask.endDate) },
    endDate: { $gte: new Date(weeklyTask.startDate) },
  }).select("_id");

  return Boolean(leave);
};

// Find missing requirements for an intern
const getMissingRequirements = async (
  weeklyTask,
  internId,
  progress
) => {
  const missingItems = [];

  // Check mandatory daily tasks
  const mandatoryTasks = (weeklyTask.dailyTasks || []).filter(
    (task) => task.mandatory !== false
  );

  for (const task of mandatoryTasks) {
    const submission = await TaskSubmission.findOne({
      weeklyTask: weeklyTask._id,
      intern: internId,
      day: task.day,
      status: "Accepted",
    }).select("_id");

    if (!submission) {
      missingItems.push(`${task.day} task review is pending`);
    }
  }

  // Check mandatory weekly deliverables
  const exempted = await hasWeeklyRequirementExemption(
    internId,
    weeklyTask
  );

  if (!exempted) {
    const mandatoryRequirements = (
      weeklyTask.weeklyRequirements || []
    ).filter((item) => item.isMandatory);

    const submittedRequirements =
      progress?.submittedRequirements || [];

    for (const requirement of mandatoryRequirements) {
      const submitted = submittedRequirements.some(
        (item) =>
          item.requirementType === requirement.requirementType &&
          typeof item.value === "string" &&
          item.value.trim()
      );

      if (!submitted) {
        missingItems.push(`${requirement.title} is missing`);
      }
    }
  }

  return missingItems;
};

// Send Thursday reminders
const sendWeeklyDeadlineReminders = async () => {
  try {
    const today = getIndiaDateKey();
    const { start, end } = getDayRange(today);

    const weeklyTasks = await WeeklyTask.find({
      status: "Active",
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    let sent = 0;

    for (const weeklyTask of weeklyTasks) {
      const internIds = weeklyTask.assignedTo || [];

      for (const internId of internIds) {
        const intern = await User.findOne({
          _id: internId,
          role: "Intern",
          accountStatus: "Active",
          internshipStatus: { $in: ["Ongoing", "Extended"] },
        }).select("_id");

        if (!intern) continue;

        const progress = await WeeklyProgress.findOne({
          weeklyTask: weeklyTask._id,
          intern: internId,
        });

        // Already approved and counted
        if (progress?.isCounted) continue;

        const missingItems = await getMissingRequirements(
          weeklyTask,
          internId,
          progress
        );

        if (!missingItems.length) continue;

        // Prevent duplicate reminders on the same day
        const existingNotification = await Notification.findOne({
          user: internId,
          type: "Weekly Deadline",
          title: `Weekly Deadline Reminder: ${weeklyTask.title}`,
          createdAt: { $gte: start, $lte: end },
        }).select("_id");

        if (existingNotification) continue;

        await Notification.create({
          user: internId,
          title: `Weekly Deadline Reminder: ${weeklyTask.title}`,
          message:
            `Your weekly deadline is approaching. Please complete the following pending requirements:\n\n` +
            missingItems.map((item) => `• ${item}`).join("\n"),
          type: "Weekly Deadline",
          link: "/weekly-progress",
        });

        sent++;
      }
    }

    console.log(
      `Weekly deadline reminders completed for ${today}. Sent: ${sent}`
    );
  } catch (error) {
    console.error("Weekly Deadline Scheduler Error:", error);
  }
};

// Run every Thursday at 10:00 AM IST
const startWeeklyDeadlineScheduler = () => {
  cron.schedule(
    "0 10 * * 4",
    () => {
      sendWeeklyDeadlineReminders();
    },
    {
      timezone: TIMEZONE,
    }
  );

  console.log("Weekly deadline scheduler started.");
};

module.exports = {
  startWeeklyDeadlineScheduler,
  sendWeeklyDeadlineReminders,
};
