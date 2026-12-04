
const cron = require("node-cron");

const User = require("../models/User");
const WeeklyTask = require("../models/WeeklyTask");
const WeeklyProgress = require("../models/WeeklyProgress");
const TaskSubmission = require("../models/TaskSubmission");
const Notification = require("../models/Notification");
const Leave = require("../models/Leave");

const TIMEZONE = "Asia/Kolkata";

const getIndiaDateKey = (date = new Date()) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const getDeadline = (endDate, gracePeriodHours = 0) => {
  const dateKey = getIndiaDateKey(new Date(endDate));

  // Weekly task deadline: end of the final day in IST
  const endOfDay = new Date(
    `${dateKey}T23:59:59.999+05:30`
  );

  return new Date(
    endOfDay.getTime() +
      Math.max(0, Number(gracePeriodHours) || 0) * 60 * 60 * 1000
  );
};

const hasWeeklyRequirementExemption = async (
  internId,
  weeklyTask
) => {
  return Leave.exists({
    intern: internId,
    status: "Approved",
    weeklyRequirementExemption: true,
    startDate: { $lte: weeklyTask.endDate },
    endDate: { $gte: weeklyTask.startDate },
  });
};

const getMissingRequirements = async (
  weeklyTask,
  internId,
  progress
) => {
  const missingItems = [];

  // Check mandatory daily tasks
  for (const task of weeklyTask.dailyTasks || []) {
    if (!task.mandatory) continue;

    const submission = await TaskSubmission.findOne({
      weeklyTask: weeklyTask._id,
      intern: internId,
      day: task.day,
      status: "Accepted",
    });

    if (!submission) {
      missingItems.push(`${task.day}: ${task.title} (not accepted)`);
    }
  }

  // Check mandatory weekly requirements
  const exempted = await hasWeeklyRequirementExemption(
    internId,
    weeklyTask
  );

  if (!exempted) {
    for (const requirement of weeklyTask.weeklyRequirements || []) {
      if (!requirement.isMandatory) continue;

      const submitted = (progress?.submittedRequirements || []).some(
        (item) =>
          item.requirementType === requirement.requirementType &&
          String(item.value || "").trim() !== ""
      );

      if (!submitted) {
        missingItems.push(
          `${requirement.title} (${requirement.requirementType})`
        );
      }
    }
  }

  return missingItems;
};

const sendMissingRequirementAlerts = async () => {
  try {
    const now = new Date();

    const weeklyTasks = await WeeklyTask.find({
      status: "Active",
      endDate: { $lte: now },
    });

    const admins = await User.find({
      role: "Admin",
      accountStatus: "Active",
    }).select("_id");

    let sentToInterns = 0;
    let sentToAdmins = 0;

    for (const weeklyTask of weeklyTasks) {
      const deadline = getDeadline(
        weeklyTask.endDate,
        weeklyTask.gracePeriodHours
      );

      // Do not mark overdue before the configured grace period ends
      if (now <= deadline) continue;

      for (const internId of weeklyTask.assignedTo || []) {
        const intern = await User.findOne({
          _id: internId,
          role: "Intern",
          accountStatus: "Active",
          internshipStatus: { $in: ["Ongoing", "Extended"] },
        }).select("_id name");

        if (!intern) continue;

        let progress = await WeeklyProgress.findOne({
          weeklyTask: weeklyTask._id,
          intern: intern._id,
        });

        if (progress?.isCounted) continue;

        const missingItems = await getMissingRequirements(
          weeklyTask,
          intern._id,
          progress
        );

        if (missingItems.length === 0) continue;

        // Create or update overdue progress
        if (!progress) {
          progress = await WeeklyProgress.create({
            weeklyTask: weeklyTask._id,
            intern: intern._id,
            status: "Overdue",
            missingItems,
          });
        } else {
          progress.status = "Overdue";
          progress.missingItems = missingItems;
          await progress.save();
        }

        const title = `Missing Requirements: ${weeklyTask.title}`;

        const message =
          `Your weekly submission is overdue. Missing or unaccepted items: ` +
          missingItems.join(", ");

        // Intern notification duplicate protection
        const internAlertExists = await Notification.exists({
          user: intern._id,
          type: "Missing Requirement",
          title,
        });

        if (!internAlertExists) {
          await Notification.create({
            user: intern._id,
            title,
            message,
            type: "Missing Requirement",
            link: "/weekly-progress",
          });

          sentToInterns++;
        }

        // Notify Admins about this intern's missing requirements
        for (const admin of admins) {
          const adminTitle =
            `Overdue Weekly Submission: ${intern.name}`;

          const adminAlertExists = await Notification.exists({
            user: admin._id,
            type: "Missing Requirement",
            title: adminTitle,
            message,
          });

          if (!adminAlertExists) {
            await Notification.create({
              user: admin._id,
              title: adminTitle,
              message:
                `${intern.name} has missing requirements in ` +
                `${weeklyTask.title}: ${missingItems.join(", ")}`,
              type: "Missing Requirement",
              link: "/weekly-progress",
            });

            sentToAdmins++;
          }
        }
      }
    }

    console.log(
      `Missing requirement alerts completed. ` +
      `Intern alerts: ${sentToInterns}, Admin alerts: ${sentToAdmins}`
    );
  } catch (error) {
    console.error("Missing requirement scheduler error:", error);
  }
};

const startMissingRequirementScheduler = () => {
  // Run daily at 9:00 AM IST
  cron.schedule(
    "0 9 * * *",
    sendMissingRequirementAlerts,
    { timezone: TIMEZONE }
  );

  console.log("Missing requirement scheduler started.");
};

module.exports = {
  startMissingRequirementScheduler,
  sendMissingRequirementAlerts,
};
