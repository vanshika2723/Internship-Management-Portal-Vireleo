
const WeeklyTask = require("../models/WeeklyTask");
const User = require("../models/User");

// Admin: Create weekly task
const createWeeklyTask = async (req, res) => {
  try {
    const {
      title,
      weekLabel,
      description,
      startDate,
      endDate,
      assignedTo,
      dailyTasks,
      weeklyRequirements,
    } = req.body;

    if (
      !title ||
      !weekLabel ||
      !description ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be before start date.",
      });
    }

    // Validate array inputs
    if (
      (assignedTo && !Array.isArray(assignedTo)) ||
      (dailyTasks && !Array.isArray(dailyTasks)) ||
      (weeklyRequirements && !Array.isArray(weeklyRequirements))
    ) {
      return res.status(400).json({
        message: "Invalid weekly task data.",
      });
    }

    // Validate assigned interns
    if (assignedTo && assignedTo.length > 0) {
      const interns = await User.find({
        _id: { $in: assignedTo },
        role: "Intern",
      });

      if (interns.length !== assignedTo.length) {
        return res.status(400).json({
          message: "One or more assigned users are invalid.",
        });
      }
    }

    // Create weekly task with mandatory checklist
    const weeklyTask = await WeeklyTask.create({
      title,
      weekLabel,
      description,
      startDate,
      endDate,
      assignedTo: assignedTo || [],
      dailyTasks: dailyTasks || [],
      weeklyRequirements: weeklyRequirements || [],
      createdBy: req.user.id || req.user._id,
    });

    res.status(201).json({
      message: "Weekly task created successfully!",
      task: weeklyTask,
    });
  } catch (error) {
    console.error("Create Weekly Task Error:", error);

    res.status(500).json({
      message: "Server error while creating weekly task.",
      error: error.message,
    });
  }
};

// Admin: Get all weekly tasks
const getAllWeeklyTasks = async (req, res) => {
  try {
    const tasks = await WeeklyTask.find()
      .populate("assignedTo", "name fullName email")
      .populate("createdBy", "name fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      tasks,
    });
  } catch (error) {
    console.error("Get All Weekly Tasks Error:", error);

    res.status(500).json({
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

    res.status(200).json({
      tasks,
    });
  } catch (error) {
    console.error("Get My Weekly Tasks Error:", error);

    res.status(500).json({
      message: "Server error while fetching your weekly tasks.",
    });
  }
};

module.exports = {
  createWeeklyTask,
  getAllWeeklyTasks,
  getMyWeeklyTasks,
};
