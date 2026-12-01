const Leave = require("../models/Leave");

// Intern: Apply for leave
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    const leave = await Leave.create({
      internId: req.user.id,
      leaveType,
      startDate,
      endDate,
      reason,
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
    const leaves = await Leave.find({ internId: req.user.id }).sort({
      createdAt: -1,
    });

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
    const { status, adminComment } = req.body;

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

    leave.status = status;
    leave.adminComment = adminComment || "";
    leave.reviewedBy = req.user.id;
    leave.reviewedAt = new Date();

    await leave.save();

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