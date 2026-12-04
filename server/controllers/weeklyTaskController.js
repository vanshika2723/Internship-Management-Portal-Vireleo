
const Notification = require("../models/Notification");
const WeeklyTask = require("../models/WeeklyTask");
const User = require("../models/User");

// Admin: Create weekly task
const mongoose = require("mongoose");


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

    // 1. Authentication validation
    const createdBy = req.user?._id || req.user?.id;

    if (!createdBy || !mongoose.Types.ObjectId.isValid(createdBy)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Valid admin authentication required.",
      });
    }

    // 2. Required field validation
    if (
      !title?.trim() ||
      !weekLabel?.trim() ||
      !description?.trim() ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    // 3. Date validation
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid weekly dates.",
      });
    }

    // 4. Assignment validation
    const validAssignmentTypes = [
      "Selected",
      "Department",
      "Batch",
      "All",
    ];

    if (!validAssignmentTypes.includes(assignmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment type.",
      });
    }

    // 5. Array validation
    const arrayFields = {
      assignedTo,
      targetDepartments,
      targetBatches,
      dailyTasks,
      weeklyRequirements,
      evaluationCriteria,
      reminders,
    };

    for (const [field, value] of Object.entries(arrayFields)) {
      if (!Array.isArray(value)) {
        return res.status(400).json({
          success: false,
          message: `${field} must be an array.`,
        });
      }
    }

    // 6. Monday-Friday validation
    const weekdays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ];

    const taskDays = dailyTasks.map((task) => task?.day);

    if (
      taskDays.length !== 5 ||
      !weekdays.every((day) => taskDays.includes(day)) ||
      new Set(taskDays).size !== 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please add exactly one task for each weekday, Monday to Friday.",
      });
    }

    // 7. Daily task validation
    if (
      dailyTasks.some(
        (task) => !task?.title || !task.title.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every daily task must have a title.",
      });
    }

    // 8. Weekly requirement validation
    if (
      weeklyRequirements.some(
        (item) => !item?.title?.trim() || !item?.requirementType
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid weekly requirements.",
      });
    }

    // 9. Evaluation criteria validation
    if (
      evaluationCriteria.some(
        (item) => !item?.criteria?.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every evaluation criterion must have a name.",
      });
    }

    // 10. Find active interns
    const internQuery = {
      role: "Intern",
      accountStatus: "Active",
    };

    if (assignmentType === "Selected") {
      if (assignedTo.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one intern.",
        });
      }

      const invalidIds = assignedTo.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      );

      if (invalidIds) {
        return res.status(400).json({
          success: false,
          message: "Invalid intern ID.",
        });
      }

      internQuery._id = {
        $in: assignedTo,
      };
    }

    if (assignmentType === "Department") {
      if (targetDepartments.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one department.",
        });
      }

      internQuery.department = {
        $in: targetDepartments,
      };
    }

    if (assignmentType === "Batch") {
      if (targetBatches.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one batch.",
        });
      }

      internQuery.batch = {
        $in: targetBatches,
      };
    }

    // 11. Fetch interns
    const interns = await User.find(internQuery).select("_id");

    if (!interns.length) {
      return res.status(400).json({
        success: false,
        message: "No active interns found for this assignment.",
      });
    }

    const internIds = interns.map((intern) => intern._id);

    // 12. Create weekly task
    const weeklyTask = await WeeklyTask.create({
      title: title.trim(),
      weekNumber: weekNumber || null,
      weekLabel: weekLabel.trim(),
      description: description.trim(),
      instructions: instructions || "",
      startDate: start,
      endDate: end,
      assignmentType,
      targetDepartments,
      targetBatches,
      assignedTo: internIds,
      dailyTasks,
      weeklyRequirements,
      evaluationCriteria,
      completionCriteria: completionCriteria || "",
      reviewerNotes: reviewerNotes || "",
      videoSettings: videoSettings || {},
      announcementText: announcementText || "",
      reminders,
      gracePeriodHours: Number(gracePeriodHours) || 0,
      createdBy,
    });

    // 13. Create notifications separately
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
      console.error(
        "Weekly Task Notification Error:",
        notificationError
      );
    }

    // 14. Success response
    return res.status(201).json({
      success: true,
      message: "Weekly task created successfully!",
      task: weeklyTask,
      assignedInterns: interns.length,
    });

  } catch (error) {
    console.error("Create Weekly Task Error:", error);

    // MongoDB validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Weekly task validation failed.",
        error: error.message,
      });
    }

    // Duplicate key errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate weekly task data.",
        error: error.message,
      });
    }

    return res.status(500).json({
      success: false,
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
