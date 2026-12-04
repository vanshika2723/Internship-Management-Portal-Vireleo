const Notification = require("../models/Notification");
const User = require("../models/User");
const TrialReview = require("../models/TrialReview");
const Attendance = require("../models/Attendance");
const DailyReport = require("../models/DailyReport");

// Calculate internship duration in calendar days (inclusive)
const calculateInternshipDuration = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const startUTC = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  const endUTC = Date.UTC(
    end.getFullYear(),
    end.getMonth(),
    end.getDate()
  );

  const totalDays =
    Math.floor((endUTC - startUTC) / (1000 * 60 * 60 * 24)) + 1;

  return `${totalDays} days`;
};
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

    if (
      !intern.department ||
      !intern.startDate ||
      !intern.expectedEndDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please assign Department, Start Date and End Date before approving this intern",
      });
    }

    if (
      new Date(intern.expectedEndDate) <=
      new Date(intern.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "End Date must be after Start Date",
      });
    }

    intern.internshipDuration = calculateInternshipDuration(
      intern.startDate,
      intern.expectedEndDate
    );

    intern.accountStatus = "Active";

    await intern.save();

    return res.status(200).json({
      success: true,
      message: "Intern approved successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        department: intern.department,
        startDate: intern.startDate,
        expectedEndDate: intern.expectedEndDate,
        internshipDuration: intern.internshipDuration,
        accountStatus: intern.accountStatus,
      },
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
const TRIAL_DAY_CRITERIA = {
  1: ["orientation", "accessSetup", "roleUnderstanding", "firstTask"],
  2: ["attendanceConsistency", "communication", "progressEvidence"],
  3: [
    "punctuality",
    "workQuality",
    "taskCompletion",
    "learningAttitude",
    "communication",
  ],
};


const hasCompleteEvaluation = (dayReview) => {
  if (!dayReview) return false;

  const requiredKeys = TRIAL_DAY_CRITERIA[Number(dayReview.day)];
  const evaluation = dayReview.evaluation;

  if (!requiredKeys || !evaluation) return false;

  return requiredKeys.every((key) => {
    let value;

    if (evaluation instanceof Map) {
      value = evaluation.get(key);
    } else if (typeof evaluation.get === "function") {
      value = evaluation.get(key);
    } else {
      value = evaluation[key];
    }

    return typeof value === "boolean";
  });
};

// Save evaluation for Day 1, Day 2 or Day 3

const updateTrialDayReview = async (req, res) => {
  try {
    const { day, evaluation, feedback } = req.body;
    const selectedDay = Number(day);

    if (![1, 2, 3].includes(selectedDay)) {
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

    // Check current trial day
    const today = new Date();
    const trialStart = new Date(trialReview.trialStartDate);

    const startDate = new Date(
      trialStart.getFullYear(),
      trialStart.getMonth(),
      trialStart.getDate()
    );

    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const currentDay =
      Math.floor(
        (todayDate - startDate) / (1000 * 60 * 60 * 24)
      ) + 1;

    if (selectedDay > currentDay) {
      return res.status(400).json({
        success: false,
        message: "You cannot evaluate a future trial day",
      });
    }

    // Validate every required criterion
    const requiredKeys = TRIAL_DAY_CRITERIA[selectedDay];
    const normalizedEvaluation = {};

    for (const key of requiredKeys) {
      if (
        !Object.prototype.hasOwnProperty.call(evaluation, key)
      ) {
        return res.status(400).json({
          success: false,
          message: `Please complete evaluation criterion: ${key}`,
        });
      }

      if (typeof evaluation[key] !== "boolean") {
        return res.status(400).json({
          success: false,
          message: `Invalid evaluation value for: ${key}`,
        });
      }

      normalizedEvaluation[key] = evaluation[key];
    }

    // Update existing review or create a new one
    const existingIndex = trialReview.dayReviews.findIndex(
      (item) => Number(item.day) === selectedDay
    );

    const dayData = {
      day: selectedDay,
      evaluation: normalizedEvaluation,
      feedback: typeof feedback === "string" ? feedback.trim() : "",
    };

    if (existingIndex >= 0) {
      trialReview.dayReviews[existingIndex].evaluation =
        normalizedEvaluation;

      trialReview.dayReviews[existingIndex].feedback =
        dayData.feedback;
    } else {
      trialReview.dayReviews.push(dayData);
    }

    await trialReview.save();

    return res.status(200).json({
      success: true,
      message: `Day ${selectedDay} evaluation saved successfully`,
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

    // Check whether Day 3 is complete
    const today = new Date();
    const trialEnd = new Date(trialReview.trialEndDate);
    trialEnd.setHours(23, 59, 59, 999);

    if (today < trialEnd) {
      return res.status(400).json({
        success: false,
        message: "Trial decision is allowed only after Day 3 is complete",
      });
    }

    // Validate all three daily evaluations
    const allDaysReviewed = [1, 2, 3].every((day) => {
      const dayReview = trialReview.dayReviews.find(
        (item) => item.day === day
      );

      return dayReview && hasCompleteEvaluation(dayReview);
    });

    if (!allDaysReviewed) {
      return res.status(400).json({
        success: false,
        message:
          "Please complete all required criteria for Day 1, Day 2 and Day 3 before submitting the final decision",
      });
    }

    // Save final admin decision
    trialReview.decision = decision;
    trialReview.feedback = feedback || "";
    trialReview.reviewedBy = req.user._id;
    trialReview.reviewedAt = new Date();

    await trialReview.save();

    // Update intern trial status
    const intern = await User.findById(req.params.id);

    if (intern && intern.role === "Intern") {
      intern.trialStatus =
        decision === "Approved" ? "Passed" : "Failed";

      await intern.save();
    }
// Send Trial Result Notification
try {
  if (intern && intern.role === "Intern") {
    const isApproved = decision === "Approved";

    await Notification.create({
      user: intern._id,
      title: isApproved
        ? "Trial Approved 🎉"
        : "Trial Declined",
      message: isApproved
        ? "Congratulations! Your 3-day trial has been approved. " +
          (feedback || "You have successfully passed the trial.")
        : "Your 3-day trial has been declined. Feedback: " +
          (feedback || "No additional feedback provided."),
      type: "Trial",
      link: "/dashboard",
    });
  }
} catch (notificationError) {
  console.error(
    "TRIAL NOTIFICATION ERROR:",
    notificationError
  );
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
// Update Intern Department, Batch and Internship Dates
const updateInternDetails = async (req, res) => {
  try {
    const {
      department,
      batch,
      startDate,
      expectedEndDate,
    } = req.body;

    if (
      typeof department !== "string" ||
      !department.trim() ||
      typeof batch !== "string" ||
      !batch.trim() ||
      !startDate ||
      !expectedEndDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Department, Batch, Start Date and End Date are required",
      });
    }

    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(expectedEndDate);

    if (
      Number.isNaN(parsedStartDate.getTime()) ||
      Number.isNaN(parsedEndDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid internship dates",
      });
    }

    if (parsedEndDate <= parsedStartDate) {
      return res.status(400).json({
        success: false,
        message: "End Date must be after Start Date",
      });
    }

    const intern = await User.findById(req.params.id);

    if (!intern || intern.role !== "Intern") {
      return res.status(404).json({
        success: false,
        message: "Intern not found",
      });
    }

    // Do not allow changing dates after a final trial decision
    const trialReview = await TrialReview.findOne({
      internId: intern._id,
    });

    const startDateChanged =
      !intern.startDate ||
      new Date(intern.startDate).getTime() !==
        parsedStartDate.getTime();

    if (
      startDateChanged &&
      trialReview &&
      trialReview.decision !== "Pending"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Trial has already been reviewed. Start date cannot be changed.",
      });
    }

    if (
      intern.completionApproved &&
      intern.completionDate &&
      parsedStartDate > new Date(intern.completionDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Start Date cannot be after completion date",
      });
    }

    const trialEndDate = new Date(parsedStartDate);
    trialEndDate.setDate(trialEndDate.getDate() + 2);

    intern.department = department.trim();
    intern.batch = batch.trim();
    intern.startDate = parsedStartDate;
    intern.expectedEndDate = parsedEndDate;

    intern.internshipDuration = calculateInternshipDuration(
      parsedStartDate,
      parsedEndDate
    );

    // Preserve the existing 3-day trial workflow
    if (startDateChanged) {
      intern.trialStatus = "In Progress";
    }

    await intern.save();

    if (startDateChanged) {
      if (!trialReview) {
        await TrialReview.create({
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
    }

    return res.status(200).json({
      success: true,
      message: "Intern details and internship dates updated successfully",
      intern: {
        _id: intern._id,
        fullName: intern.fullName,
        department: intern.department,
        batch: intern.batch,
        startDate: intern.startDate,
        expectedEndDate: intern.expectedEndDate,
        internshipDuration: intern.internshipDuration,
        trialStatus: intern.trialStatus,
      },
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
