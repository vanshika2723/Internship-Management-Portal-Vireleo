
const Leave = require("../models/Leave");
const AuditLog = require("../models/AuditLog");

// Intern: Apply for leave
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const validLeaveTypes = [
      "Sick Leave",
      "Casual Leave",
      "Personal Leave",
      "Other",
    ];

    if (!validLeaveTypes.includes(leaveType)) {
      return res.status(400).json({
        message: "Invalid leave type",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Please provide valid dates",
      });
    }

    if (end < start) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    // Prevent overlapping pending or approved leave requests
    const existingLeave = await Leave.findOne({
      internId: req.user.id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (existingLeave) {
      return res.status(400).json({
        message: "A leave request already exists for these dates",
      });
    }

    const leave = await Leave.create({
      internId: req.user.id,
      leaveType,
      startDate: start,
      endDate: end,
      reason: reason.trim(),
    });

    res.status(201).json({
      message: "Leave request submitted successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to apply for leave",
      error: error.message,
    });
  }
};

// Intern: Get own leave requests
const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({
      internId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(leaves);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch leave requests",
      error: error.message,
    });
  }
};

// Admin: Get all leave requests
const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate("internId", "name email")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(leaves);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch leave requests",
      error: error.message,
    });
  }
};

// Admin: Approve or reject leave
const reviewLeave = async (req, res) => {
  try {
    const { status, adminComment, weeklyRequirementExemption } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    if (status === "Rejected" && !adminComment?.trim()) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    if (
      weeklyRequirementExemption !== undefined &&
      typeof weeklyRequirementExemption !== "boolean"
    ) {
      return res.status(400).json({
        message: "Weekly requirement exemption must be true or false",
      });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        message: "Leave request not found",
      });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: "This leave request has already been reviewed",
      });
    }

    const before = {
      status: leave.status,
      adminComment: leave.adminComment,
      weeklyRequirementExemption:
        leave.weeklyRequirementExemption || false,
    };

    leave.status = status;
    leave.adminComment = adminComment?.trim() || "";
    
    leave.reviewedBy = req.user.id;
    leave.reviewedAt = new Date();

    // Only an approved leave can receive an exemption.
    leave.weeklyRequirementExemption =
      status === "Approved"
        ? weeklyRequirementExemption === true
        : false;

    await leave.save();

    await AuditLog.create({
      actorId: req.user.id,
      action:
        status === "Approved" ? "LEAVE_APPROVED" : "LEAVE_REJECTED",
      entityType: "Leave",
      entityId: leave._id,
      before,
      after: {
        status: leave.status,
        adminComment: leave.adminComment,
        weeklyRequirementExemption:
          leave.weeklyRequirementExemption,
      },
      reason: leave.adminComment || `Leave ${status.toLowerCase()}`,
    });

    res.status(200).json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to review leave request",
      error: error.message,
    });
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  reviewLeave,
};
