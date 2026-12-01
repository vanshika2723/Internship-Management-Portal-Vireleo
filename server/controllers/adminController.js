
const User = require("../models/User");

// Get all pending intern registrations
const getPendingInterns = async (req, res) => {
  try {
    const interns = await User.find({
      role: "Intern",
      accountStatus: "Pending Approval",
    }).select("-password");

    res.status(200).json({
      success: true,
      count: interns.length,
      interns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch pending interns",
    });
  }
};

// Get all active interns (for assigning weekly tasks)
const getAllInterns = async (req, res) => {
  try {
    const interns = await User.find({
      role: "Intern",
      accountStatus: "Active",
    }).select("-password");

    res.status(200).json({
      success: true,
      count: interns.length,
      interns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch interns",
    });
  }
};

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

    res.status(200).json({
      success: true,
      message: "Intern approved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to approve intern",
    });
  }
};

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

    res.status(200).json({
      success: true,
      message: "Intern registration rejected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reject intern",
    });
  }
};

module.exports = {
  getPendingInterns,
  getAllInterns,
  approveIntern,
  rejectIntern,
};
