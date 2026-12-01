const DailyReport = require("../models/DailyReport");

// Get current date in India timezone
const getIndiaDateKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// Submit daily report
const submitDailyReport = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;
    const dateKey = getIndiaDateKey();

    const {
      workCompleted,
      tasksWorked,
      challenges,
      tomorrowPlan,
      projectLink,
      commitLink,
    } = req.body;

    // Required field validation
    if (!workCompleted?.trim() || !tasksWorked?.trim() || !tomorrowPlan?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required report fields.",
      });
    }

    // Check if report already submitted today
    const existingReport = await DailyReport.findOne({
      internId,
      dateKey,
    });

    if (existingReport) {
      return res.status(409).json({
        success: false,
        message: "Today's daily report has already been submitted.",
      });
    }

    const report = await DailyReport.create({
      internId,
      dateKey,
      workCompleted,
      tasksWorked,
      challenges: challenges || "",
      tomorrowPlan,
      projectLink: projectLink || "",
      commitLink: commitLink || "",
    });

    return res.status(201).json({
      success: true,
      message: "Daily report submitted successfully.",
      report,
    });
  } catch (error) {
    console.error("SUBMIT DAILY REPORT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit daily report.",
    });
  }
};

// Get logged-in intern's reports
const getMyDailyReports = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;

    const reports = await DailyReport.find({ internId })
      .sort({ dateKey: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("GET DAILY REPORTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch daily reports.",
    });
  }
};

module.exports = {
  submitDailyReport,
  getMyDailyReports,
};