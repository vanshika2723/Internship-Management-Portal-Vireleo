const DailyReport = require("../models/DailyReport");
const Notification = require("../models/Notification");

// Get current date in India timezone
const getIndiaDateKey = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// Convert uploaded files into evidence records
const getEvidenceFiles = (files = []) => {
  return files.map((file) => ({
    fileName: file.originalname,
    fileUrl: file.path,
    mimeType: file.mimetype,
    size: file.size || 0,
    uploadedAt: new Date(),
  }));
};

// Intern: Submit or resubmit daily report
const submitDailyReport = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;
    const dateKey = getIndiaDateKey();

    const {
      reportId,
      workCompleted,
      tasksWorked,
      challenges,
      tomorrowPlan,
      projectLink,
      commitLink,
    } = req.body;

    if (
      !workCompleted?.trim() ||
      !tasksWorked?.trim() ||
      !tomorrowPlan?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required report fields.",
      });
    }

    const uploadedEvidence = getEvidenceFiles(req.files);

    // Find report by ID during revision, otherwise check today's report
    const existingReport = reportId
      ? await DailyReport.findOne({ _id: reportId, internId })
      : await DailyReport.findOne({ internId, dateKey });

    if (reportId && !existingReport) {
      return res.status(404).json({
        success: false,
        message: "Daily report not found.",
      });
    }

    // Resubmission after Admin revision request
    if (existingReport) {
      if (existingReport.status !== "Needs Revision") {
        return res.status(409).json({
          success: false,
          message:
            "Resubmission is allowed only after Admin requests revision.",
        });
      }

      // Save previous submission including its evidence
      existingReport.previousVersions.push({
        version: existingReport.version || 1,
        workCompleted: existingReport.workCompleted,
        tasksWorked: existingReport.tasksWorked,
        challenges: existingReport.challenges,
        tomorrowPlan: existingReport.tomorrowPlan,
        projectLink: existingReport.projectLink,
        commitLink: existingReport.commitLink,
        evidence: existingReport.evidence || [],
        submittedAt: existingReport.updatedAt || existingReport.createdAt,
      });

      // Update corrected report
      existingReport.workCompleted = workCompleted.trim();
      existingReport.tasksWorked = tasksWorked.trim();
      existingReport.challenges = challenges?.trim() || "";
      existingReport.tomorrowPlan = tomorrowPlan.trim();
      existingReport.projectLink = projectLink?.trim() || "";
      existingReport.commitLink = commitLink?.trim() || "";

      // Replace evidence only when new files are uploaded
      if (uploadedEvidence.length > 0) {
        existingReport.evidence = uploadedEvidence;
      }

      existingReport.version = (existingReport.version || 1) + 1;
      existingReport.status = "Submitted";

      existingReport.adminFeedback = "";
      existingReport.reviewedBy = null;
      existingReport.reviewedAt = null;

      await existingReport.save();

      return res.status(200).json({
        success: true,
        message: `Daily report resubmitted successfully. Version ${existingReport.version} created.`,
        report: existingReport,
      });
    }

    // First submission
    const report = await DailyReport.create({
      internId,
      dateKey,
      workCompleted: workCompleted.trim(),
      tasksWorked: tasksWorked.trim(),
      challenges: challenges?.trim() || "",
      tomorrowPlan: tomorrowPlan.trim(),
      projectLink: projectLink?.trim() || "",
      commitLink: commitLink?.trim() || "",
      evidence: uploadedEvidence,
      version: 1,
      status: "Submitted",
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

// Intern: Get own reports with version and review history
const getMyDailyReports = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;

    const reports = await DailyReport.find({ internId })
      .populate("reviewHistory.reviewedBy", "fullName email")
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

// Admin: Get all daily reports
const getAllDailyReports = async (req, res) => {
  try {
    const reports = await DailyReport.find()
      .populate("internId", "fullName email department batch")
      .populate("reviewedBy", "fullName email")
      .populate("reviewHistory.reviewedBy", "fullName email")
      .sort({ dateKey: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("GET ALL DAILY REPORTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch daily reports.",
    });
  }
};

// Admin: Review daily report
const reviewDailyReport = async (req, res) => {
  try {
    const adminId = req.user.id || req.user._id;
    const { status, adminFeedback } = req.body;

    const allowedStatuses = [
      "Accepted",
      "Rejected",
      "Needs Revision",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review status.",
      });
    }

    if (
      ["Rejected", "Needs Revision"].includes(status) &&
      !adminFeedback?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback is required for rejection or revision.",
      });
    }

    const report = await DailyReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Daily report not found.",
      });
    }

    if (!["Submitted", "Pending"].includes(report.status)) {
      return res.status(400).json({
        success: false,
        message: "This report has already been reviewed.",
      });
    }

    // Save review decision in history
    report.reviewHistory.push({
      status,
      feedback: adminFeedback?.trim() || "",
      reviewedBy: adminId,
      reviewedAt: new Date(),
      versionReviewed: report.version || 1,
    });

    // Update latest review details
    report.status = status;
    report.adminFeedback = adminFeedback?.trim() || "";
    report.reviewedBy = adminId;
    report.reviewedAt = new Date();

    await report.save();

    // Notify intern when report needs revision
if (status === "Needs Revision") {
  try {
    await Notification.create({
      user: report.internId,
      title: "Daily Report Needs Revision",
      message: adminFeedback.trim(),
      type: "Daily Report",
      link: "/daily-reports",
    });
  } catch (notificationError) {
    console.error(
      "DAILY REPORT NOTIFICATION ERROR:",
      notificationError
    );
  }
}

    return res.status(200).json({
      success: true,
      message: `Daily report ${status.toLowerCase()} successfully.`,
      report,
    });
  } catch (error) {
    console.error("REVIEW DAILY REPORT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to review daily report.",
    });
  }
};

module.exports = {
  submitDailyReport,
  getMyDailyReports,
  getAllDailyReports,
  reviewDailyReport,
};
