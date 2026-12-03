
const TaskSubmission = require("../models/TaskSubmission");
const WeeklyTask = require("../models/WeeklyTask");
const Notification = require("../models/Notification");
const User = require("../models/User");

// Notify all admins when an intern submits a daily task
const notifyAdminsAboutSubmission = async (internId, weeklyTask, day) => {
  try {
    const [intern, admins] = await Promise.all([
      User.findById(internId).select("fullName"),
      User.find({ role: "Admin" }).select("_id"),
    ]);

    if (!admins.length) return;

    const internName = intern?.fullName || "An Intern";

    await Notification.insertMany(
      admins.map((admin) => ({
        user: admin._id,
        title: "Daily Task Submitted",
        message: `${internName} has submitted the ${day} task for "${weeklyTask.title}". Please review the submission.`,
        type: "Task",
        link: "/admin/task-submissions",
      }))
    );
  } catch (error) {
    console.error("Admin Submission Notification Error:", error);
  }
};

// @desc    Intern submits daily task
// @route   POST /api/task-submissions/submit
// @access  Intern
const submitDailyTask = async (req, res) => {
  try {
    const {
      weeklyTaskId,
      day,
      workCompleted,
      workInProgress,
      learning,
      challenges,
      nextSteps,
      githubUrl,
      liveProjectUrl,
      evidence,
    } = req.body;

    if (!weeklyTaskId || !day || !workCompleted || !learning) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const weeklyTask = await WeeklyTask.findOne({
      _id: weeklyTaskId,
      assignedTo: req.user._id,
      status: "Active",
    });

    if (!weeklyTask) {
      return res.status(404).json({
        success: false,
        message: "Weekly task not found or not assigned to you.",
      });
    }

    const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    if (!validDays.includes(day)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task day.",
      });
    }

    const dailyTaskExists = weeklyTask.dailyTasks.some(
      (task) => task.day === day
    );

    if (!dailyTaskExists) {
      return res.status(400).json({
        success: false,
        message: "No daily task is assigned for this day.",
      });
    }

    const existingSubmission = await TaskSubmission.findOne({
      weeklyTask: weeklyTaskId,
      intern: req.user._id,
      day,
    });

    if (existingSubmission) {
      if (existingSubmission.status === "Accepted") {
        return res.status(400).json({
          success: false,
          message: "This task has already been accepted.",
        });
      }

      existingSubmission.workCompleted = workCompleted;
      existingSubmission.workInProgress = workInProgress || "";
      existingSubmission.learning = learning;
      existingSubmission.challenges = challenges || "";
      existingSubmission.nextSteps = nextSteps || "";
      existingSubmission.githubUrl = githubUrl || "";
      existingSubmission.liveProjectUrl = liveProjectUrl || "";
      existingSubmission.evidence = evidence || "";
      existingSubmission.status = "Submitted";
      existingSubmission.adminFeedback = "";
      existingSubmission.reviewedBy = null;
      existingSubmission.reviewedAt = null;

      await existingSubmission.save();

      await notifyAdminsAboutSubmission(
        req.user._id,
        weeklyTask,
        day
      );

      return res.status(200).json({
        success: true,
        message: "Task submission updated successfully.",
        submission: existingSubmission,
      });
    }

    const submission = await TaskSubmission.create({
      weeklyTask: weeklyTaskId,
      intern: req.user._id,
      day,
      workCompleted,
      workInProgress: workInProgress || "",
      learning,
      challenges: challenges || "",
      nextSteps: nextSteps || "",
      githubUrl: githubUrl || "",
      liveProjectUrl: liveProjectUrl || "",
      evidence: evidence || "",
    });

    await notifyAdminsAboutSubmission(
      req.user._id,
      weeklyTask,
      day
    );

    res.status(201).json({
      success: true,
      message: "Daily task submitted successfully.",
      submission,
    });
  } catch (error) {
    console.error("Submit daily task error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while submitting task.",
    });
  }
};

// @desc    Intern views own submissions
// @route   GET /api/task-submissions/my
// @access  Intern
const getMySubmissions = async (req, res) => {
  try {
    const submissions = await TaskSubmission.find({
      intern: req.user._id,
    })
      .populate("weeklyTask", "title weekLabel")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      submissions,
    });
  } catch (error) {
    console.error("Get my submissions error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching submissions.",
    });
  }
};

// @desc    Admin views all submissions
// @route   GET /api/task-submissions/all
// @access  Admin
const getAllSubmissions = async (req, res) => {
  try {
    const submissions = await TaskSubmission.find()
      .populate("intern", "fullName email")
      .populate("weeklyTask", "title weekLabel")
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      submissions,
    });
  } catch (error) {
    console.error("Get all submissions error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching submissions.",
    });
  }
};

// @desc    Admin reviews a submission
// @route   PATCH /api/task-submissions/review/:id
// @access  Admin
const reviewSubmission = async (req, res) => {
  try {
    const { status, adminFeedback } = req.body;

    const allowedStatuses = ["Accepted", "Needs Revision", "Rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review status.",
      });
    }

    const submission = await TaskSubmission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }
    if (submission.status === "Accepted") {
  return res.status(400).json({
    success: false,
    message: "This submission has already been accepted.",
  });
}

    submission.status = status;
    submission.adminFeedback = adminFeedback || "";
    submission.reviewedBy = req.user._id;
    submission.reviewedAt = new Date();

    await submission.save();

    res.status(200).json({
      success: true,
      message: "Submission reviewed successfully.",
      submission,
    });
  } catch (error) {
    console.error("Review submission error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while reviewing submission.",
    });
  }
};

module.exports = {
  submitDailyTask,
  getMySubmissions,
  getAllSubmissions,
  reviewSubmission,
};
