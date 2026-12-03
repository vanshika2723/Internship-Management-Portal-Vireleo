
const User = require("../models/User");
const TrialReview = require("../models/TrialReview");
const Attendance = require("../models/Attendance");
const DailyReport = require("../models/DailyReport");

// Get all pending intern registrations
const getPendingInterns = async (req, res) => {
  try {
    const interns = await User.find({
      role: "Intern",
      accountStatus: "Pending Approval",
    }).select("-password");

    return res.status(200).json({
      success: true,
      count: interns.length,
      interns,
    });
  } catch (error) {
    console.error("GET PENDING INTERNS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending interns",
    });
  }
};
// SUSPEND INTERN
const suspendIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Only active interns can be suspended",
      });
    }

    intern.accountStatus = "Suspended";
    await intern.save();

    res.status(200).json({
      success: true,
      message: "Intern suspended successfully",
      intern,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// UNSUSPEND INTERN
const unsuspendIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Suspended") {
      return res.status(400).json({
        success: false,
        message: "Only suspended interns can be unsuspended",
      });
    }

    intern.accountStatus = "Active";
    await intern.save();

    res.status(200).json({
      success: true,
      message: "Intern activated successfully",
      intern,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Get all active interns
const getAllInterns = async (req, res) => {
  try {
   const interns = await User.find({
  role: "Intern",
  accountStatus: {
    $in: ["Active", "Deactivated", "Suspended"],
  },
}).select("-password");

    return res.status(200).json({
      success: true,
      count: interns.length,
      interns,
    });
  } catch (error) {
    console.error("GET ALL INTERNS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch interns",
    });
  }
};

// Approve intern registration
const approveIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Pending Approval") {
      return res.status(400).json({
        success: false,
        message: "This intern is not pending approval",
      });
    }

    intern.accountStatus = "Active";
    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern approved successfully",
    });
  } catch (error) {
    console.error("APPROVE INTERN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to approve intern",
    });
  }
};

// Reject intern registration
const rejectIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Pending Approval") {
      return res.status(400).json({
        success: false,
        message: "This intern is not pending approval",
      });
    }

    intern.accountStatus = "Deactivated";
    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern registration rejected",
    });
  } catch (error) {
    console.error("REJECT INTERN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reject intern",
    });
  }
};

// Activate an intern account
const activateIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus === "Pending Approval") {
      return res.status(400).json({
        success: false,
        message: "Pending interns must be approved first",
      });
    }

    if (intern.accountStatus === "Active") {
      return res.status(400).json({
        success: false,
        message: "Intern account is already active",
      });
    }

    intern.accountStatus = "Active";
    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern account activated successfully",
    });
  } catch (error) {
    console.error("ACTIVATE INTERN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to activate intern account",
    });
  }
};

// Deactivate an intern account
const deactivateIntern = async (req, res) => {
  try {
    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Only active interns can be deactivated",
      });
    }

    intern.accountStatus = "Deactivated";
    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern account deactivated successfully",
    });
  } catch (error) {
    console.error("DEACTIVATE INTERN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to deactivate intern account",
    });
  }
};

// Final Internship Completion & Admin Approval
const approveInternshipCompletion = async (req, res) => {
  try {
    const { completionDate, completionRemarks } = req.body;

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (intern.accountStatus !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Only active interns can be marked completed",
      });
    }

    if (intern.completionApproved) {
      return res.status(400).json({
        success: false,
        message: "Internship completion already approved",
      });
    }

    if (!completionDate) {
      return res.status(400).json({
        success: false,
        message: "Completion date is required",
      });
    }

    const parsedCompletionDate = new Date(completionDate);

    if (Number.isNaN(parsedCompletionDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid completion date",
      });
    }

    if (
      intern.startDate &&
      parsedCompletionDate < new Date(intern.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Completion date cannot be before internship start date",
      });
    }

    intern.internshipStatus = "Completed";
    intern.completionDate = parsedCompletionDate;
    intern.completionApproved = true;
    intern.completionApprovedAt = new Date();
    intern.completionApprovedBy = req.user._id;
    intern.completionRemarks = completionRemarks || "";

    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Internship completion approved successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        internshipStatus: intern.internshipStatus,
        completionDate: intern.completionDate,
        completionApproved: intern.completionApproved,
        completionApprovedAt: intern.completionApprovedAt,
        completionRemarks: intern.completionRemarks,
      },
    });
  } catch (error) {
    console.error("COMPLETION APPROVAL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to approve internship completion",
    });
  }
};

// Update intern start date and create/update 3-day trial
const updateInternStartDate = async (req, res) => {
  try {
    const { startDate } = req.body;

    if (!startDate) {
      return res.status(400).json({
        success: false,
        message: "Internship start date is required",
      });
    }

    const parsedStartDate = new Date(startDate);

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship start date",
      });
    }

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (parsedStartDate > today) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be in the future",
      });
    }

    if (
      intern.completionApproved &&
      intern.completionDate &&
      parsedStartDate > new Date(intern.completionDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after completion date",
      });
    }

    let trialReview = await TrialReview.findOne({
      internId: intern._id,
    });

    if (trialReview && trialReview.decision !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Trial has already been reviewed. Start date cannot be changed.",
      });
    }

    // Trial duration: 3 calendar days including the start date
    const trialEndDate = new Date(parsedStartDate);
    trialEndDate.setDate(trialEndDate.getDate() + 2);

  intern.startDate = parsedStartDate;
intern.trialStatus = "In Progress";

await intern.save();

    if (!trialReview) {
      trialReview = await TrialReview.create({
        internId: intern._id,
        trialStartDate: parsedStartDate,
        trialEndDate,
        decision: "Pending",
      });
    } else {
      trialReview.trialStartDate = parsedStartDate;
      trialReview.trialEndDate = trialEndDate;
      trialReview.dayReviews = [];
      await trialReview.save();
    }

    return res.status(200).json({
      success: true,
      message: "Start date updated and 3-day trial scheduled successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        startDate: intern.startDate,
      },
      trialReview,
    });
  } catch (error) {
    console.error("UPDATE START DATE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update internship start date",
    });
  }
};

// Update Intern Expected End Date
const updateInternEndDate = async (req, res) => {
  try {
    const { expectedEndDate } = req.body;

    if (!expectedEndDate) {
      return res.status(400).json({
        success: false,
        message: "Expected internship end date is required",
      });
    }

    const parsedEndDate = new Date(expectedEndDate);

    if (Number.isNaN(parsedEndDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid expected end date",
      });
    }

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (
      intern.startDate &&
      parsedEndDate <= new Date(intern.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expected end date must be after internship start date",
      });
    }

    intern.expectedEndDate = parsedEndDate;

    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Expected internship end date updated successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        startDate: intern.startDate,
        expectedEndDate: intern.expectedEndDate,
      },
    });
  } catch (error) {
    console.error("UPDATE END DATE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update expected internship end date",
    });
  }
};

// Get all interns with trial review details
const getTrialReviews = async (req, res) => {
  try {
    const trials = await TrialReview.find()
      .populate("internId", "fullName email department startDate accountStatus")
      .populate("reviewedBy", "fullName email")
      .sort({ trialStartDate: -1 });

    return res.status(200).json({
      success: true,
      count: trials.length,
      trials,
    });
  } catch (error) {
    console.error("GET TRIAL REVIEWS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch trial reviews",
    });
  }
};

// Get one intern's trial evidence
const getTrialReviewDetails = async (req, res) => {
  try {
    const trialReview = await TrialReview.findOne({
      internId: req.params.id,
    })
      .populate("internId", "fullName email department startDate accountStatus")
      .populate("reviewedBy", "fullName email");

    if (!trialReview) {
      return res.status(404).json({
        success: false,
        message: "Trial review not found",
      });
    }

    const internId = req.params.id;

    const start = new Date(trialReview.trialStartDate);
    const end = new Date(trialReview.trialEndDate);

    end.setHours(23, 59, 59, 999);

    const [attendance, dailyReports] = await Promise.all([
      Attendance.find({
        internId,
        dateKey: {
          $gte: trialReview.trialStartDate.toISOString().slice(0, 10),
          $lte: trialReview.trialEndDate.toISOString().slice(0, 10),
        },
      }).sort({ dateKey: 1 }),

      DailyReport.find({
        internId,
        createdAt: {
          $gte: start,
          $lte: end,
        },
      }).sort({ dateKey: 1 }),
    ]);

    return res.status(200).json({
      success: true,
      trialReview,
      attendance,
      dailyReports,
    });
  } catch (error) {
    console.error("GET TRIAL DETAILS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch trial details",
    });
  }
};

// Save evaluation for Day 1, Day 2 or Day 3
const updateTrialDayReview = async (req, res) => {
  try {
    const { day, evaluation, feedback } = req.body;

    if (![1, 2, 3].includes(Number(day))) {
      return res.status(400).json({
        success: false,
        message: "Trial day must be 1, 2 or 3",
      });
    }

    if (
      !evaluation ||
      typeof evaluation !== "object" ||
      Array.isArray(evaluation)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid evaluation details are required",
      });
    }

    const trialReview = await TrialReview.findOne({
      internId: req.params.id,
    });

    if (!trialReview) {
      return res.status(404).json({
        success: false,
        message: "Trial review not found",
      });
    }

    if (trialReview.decision !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Trial has already been decided",
      });
    }

    const today = new Date();
    const trialStart = new Date(trialReview.trialStartDate);
    trialStart.setHours(0, 0, 0, 0);

    const currentDay = Math.floor(
      (new Date(today.getFullYear(), today.getMonth(), today.getDate()) -
        new Date(trialStart.getFullYear(), trialStart.getMonth(), trialStart.getDate())) /
        (1000 * 60 * 60 * 24)
    ) + 1;

    if (Number(day) > currentDay) {
      return res.status(400).json({
        success: false,
        message: "You cannot evaluate a future trial day",
      });
    }

    const normalizedEvaluation = {};

    for (const [key, value] of Object.entries(evaluation)) {
      if (typeof value !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Evaluation values must be true or false",
        });
      }

      normalizedEvaluation[key] = value;
    }

    const existingIndex = trialReview.dayReviews.findIndex(
      (item) => item.day === Number(day)
    );

    const dayData = {
      day: Number(day),
      evaluation: normalizedEvaluation,
      feedback: feedback || "",
    };

    if (existingIndex >= 0) {
      trialReview.dayReviews[existingIndex] = dayData;
    } else {
      trialReview.dayReviews.push(dayData);
    }

    await trialReview.save();

    return res.status(200).json({
      success: true,
      message: `Day ${day} evaluation saved successfully`,
      trialReview,
    });
  } catch (error) {
    console.error("UPDATE TRIAL DAY ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save trial day evaluation",
    });
  }
};

// Admin's final trial decision
const decideTrial = async (req, res) => {
  try {
    const { decision, feedback } = req.body;

    if (!["Approved", "Declined"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be Approved or Declined",
      });
    }

    const trialReview = await TrialReview.findOne({
      internId: req.params.id,
    });

    if (!trialReview) {
      return res.status(404).json({
        success: false,
        message: "Trial review not found",
      });
    }

    if (trialReview.decision !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Trial decision has already been submitted",
      });
    }

    const today = new Date();
    const trialEnd = new Date(trialReview.trialEndDate);
    trialEnd.setHours(23, 59, 59, 999);

    if (today < trialEnd) {
      return res.status(400).json({
        success: false,
        message: "Trial decision is allowed only after Day 3 is complete",
      });
    }

    const reviewedDays = trialReview.dayReviews.map((item) => item.day);
    const allDaysReviewed = [1, 2, 3].every((day) =>
      reviewedDays.includes(day)
    );

    if (!allDaysReviewed) {
      return res.status(400).json({
        success: false,
        message: "Please complete all three daily evaluations first",
      });
    }

    trialReview.decision = decision;
    trialReview.feedback = feedback || "";
    trialReview.reviewedBy = req.user._id;
    trialReview.reviewedAt = new Date();

  await trialReview.save();

const intern = await User.findById(req.params.id);

if (intern && intern.role === "Intern") {
  intern.trialStatus =
    decision === "Approved" ? "Passed" : "Failed";

  await intern.save();
}

return res.status(200).json({
  success: true,
  message: `Trial ${decision.toLowerCase()} successfully`,
  trialReview,
  trialStatus: intern?.trialStatus,
});
  } catch (error) {
    console.error("DECIDE TRIAL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit trial decision",
    });
  }
};
// Update Intern Department and Batch
const updateInternDetails = async (req, res) => {
  try {
    const { department, batch } = req.body;

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    if (
      typeof department !== "string" ||
      !department.trim() ||
      typeof batch !== "string" ||
      !batch.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Department and batch are required",
      });
    }

    intern.department = department.trim();
    intern.batch = batch.trim();

    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern department and batch updated successfully",
      intern,
    });
  } catch (error) {
    console.error("UPDATE INTERN DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update intern details",
    });
  }
};
// Assign Supervisor to Intern
const assignSupervisor = async (req, res) => {
  try {
    const { supervisor } = req.body;

    if (typeof supervisor !== "string" || !supervisor.trim()) {
      return res.status(400).json({
        success: false,
        message: "Supervisor name is required",
      });
    }

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    intern.supervisor = supervisor.trim();

    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Supervisor assigned successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        supervisor: intern.supervisor,
      },
    });
  } catch (error) {
    console.error("ASSIGN SUPERVISOR ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign supervisor",
    });
  }
};

module.exports = {
  getPendingInterns,
  getAllInterns,
  approveIntern,
  rejectIntern,
  approveInternshipCompletion,
  updateInternStartDate,
  getTrialReviews,
  getTrialReviewDetails,
  updateTrialDayReview,
  decideTrial,
  activateIntern,
deactivateIntern,
suspendIntern,
unsuspendIntern,
  assignSupervisor,
  updateInternDetails,
  updateInternEndDate,
};
