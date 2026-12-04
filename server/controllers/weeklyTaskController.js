
const Notification = require("../models/Notification");
const WeeklyTask = require("../models/WeeklyTask");
const User = require("../models/User");

// Admin: Create weekly task
const createWeeklyTask = async (req, res) => {
  try {
    const {
      title,
      weekNumber,
      weekLabel,
      description,
      instructions,
      startDate,
      endDate,
      assignmentType = "Selected",
      targetDepartments = [],
      targetBatches = [],
      assignedTo = [],
      dailyTasks = [],
      weeklyRequirements = [],
      evaluationCriteria = [],
      completionCriteria,
      reviewerNotes,
      videoSettings,
      announcementText,
      reminders = [],
      gracePeriodHours = 0,
    } = req.body;

    // Required field validation
    if (!title || !weekLabel || !description || !startDate || !endDate) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({
        message: "Please provide valid weekly dates.",
      });
    }

    // Assignment validation
    if (!["Selected", "Department", "Batch", "All"].includes(assignmentType)) {
      return res.status(400).json({
        message: "Invalid assignment type.",
      });
    }

    const arrayFields = [
      assignedTo,
      targetDepartments,
      targetBatches,
      dailyTasks,
      weeklyRequirements,
      evaluationCriteria,
      reminders,
    ];

    if (!arrayFields.every(Array.isArray)) {
      return res.status(400).json({
        message: "Invalid weekly task data.",
      });
    }

    // Validate Monday-Friday tasks
    const weekdays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ];

    const taskDays = dailyTasks.map((task) => task.day);

    if (
      taskDays.length !== 5 ||
      !weekdays.every((day) => taskDays.includes(day)) ||
      new Set(taskDays).size !== 5
    ) {
      return res.status(400).json({
        message: "Please add exactly one task for each weekday, Monday to Friday.",
      });
    }

    if (dailyTasks.some((task) => !task.title || !task.title.trim())) {
      return res.status(400).json({
        message: "Every daily task must have a title.",
      });
    }

    // Find active interns
    const internQuery = {
      role: "Intern",
      accountStatus: "Active",
    };

    if (assignmentType === "Selected") {
      if (assignedTo.length === 0) {
        return res.status(400).json({
          message: "Please select at least one intern.",
        });
      }

      internQuery._id = { $in: assignedTo };
    }

    if (assignmentType === "Department") {
      if (targetDepartments.length === 0) {
        return res.status(400).json({
          message: "Please select at least one department.",
        });
      }

      internQuery.department = { $in: targetDepartments };
    }

    if (assignmentType === "Batch") {
      if (targetBatches.length === 0) {
        return res.status(400).json({
          message: "Please select at least one batch.",
        });
      }

      internQuery.batch = { $in: targetBatches };
    }

    const interns = await User.find(internQuery).select("_id");

    if (interns.length === 0) {
      return res.status(400).json({
        message: "No active interns found for this assignment.",
      });
    }

    const internIds = interns.map((intern) => intern._id);

    // Create weekly task
    const weeklyTask = await WeeklyTask.create({
      title,
      weekNumber,
      weekLabel,
      description,
      instructions,
      startDate: start,
      endDate: end,
      assignmentType,
      targetDepartments,
      targetBatches,
      assignedTo: internIds,
      dailyTasks,
      weeklyRequirements,
      evaluationCriteria,
      completionCriteria,
      reviewerNotes,
      videoSettings,
      announcementText,
      reminders,
      gracePeriodHours,
      createdBy: req.user.id || req.user._id,
    });

    // Notify assigned interns
    try {
      await Notification.insertMany(
        interns.map((intern) => ({
          user: intern._id,
          title: "New Weekly Task Assigned",
          message:
            announcementText ||
            `You have been assigned "${title}" (${weekLabel}). Please check your dashboard.`,
         type: "Task Assignment",
          link: "/dashboard",
        }))
      );
    } catch (notificationError) {
      console.error("Weekly Task Notification Error:", notificationError);
    }

    return res.status(201).json({
      message: "Weekly task created successfully!",
      task: weeklyTask,
      assignedInterns: interns.length,
    });
  } catch (error) {
    console.error("Create Weekly Task Error:", error);

    return res.status(500).json({
      message: "Server error while creating weekly task.",
      error: error.message,
    });
  }
};

// Admin: Get all weekly tasks
const getAllWeeklyTasks = async (req, res) => {
  try {
    const tasks = await WeeklyTask.find()
      .populate("assignedTo", "fullName email department batch")
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });
  } catch (error) {
    console.error("Get All Weekly Tasks Error:", error);

    return res.status(500).json({
      message: "Server error while fetching weekly tasks.",
    });
  }
};

// Intern: Get assigned weekly tasks
const getMyWeeklyTasks = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;

    const tasks = await WeeklyTask.find({
      assignedTo: internId,
      status: "Active",
    })
      .sort({ startDate: -1 })
      .lean();

    return res.status(200).json({ tasks });
  } catch (error) {
    console.error("Get My Weekly Tasks Error:", error);

    return res.status(500).json({
      message: "Server error while fetching your weekly tasks.",
    });
  }
};

module.exports = {
  createWeeklyTask,
  getAllWeeklyTasks,
  getMyWeeklyTasks,
};
