
const Announcement = require("../models/Announcement");
const Notification = require("../models/Notification");
const User = require("../models/User");
const Batch = require("../models/Batch");
const Department = require("../models/Department");

// CREATE ANNOUNCEMENT
exports.createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      body,
      audience,
      targetBatch,
      targetDepartment,
      selectedUsers,
      publishAt,
      expiresAt,
    } = req.body;

    if (!title || !body || !audience) {
      return res.status(400).json({
        success: false,
        message: "Title, body and audience are required",
      });
    }

    if (!["All", "Batch", "Department", "Selected"].includes(audience)) {
      return res.status(400).json({
        success: false,
        message: "Invalid announcement audience",
      });
    }

    let userFilter = {
      role: "Intern",
      accountStatus: "Active",
    };

    if (audience === "Batch") {
      if (!targetBatch) {
        return res.status(400).json({
          success: false,
          message: "Please select a batch",
        });
      }

      const batch = await Batch.findOne({ name: targetBatch });

      if (!batch) {
        return res.status(404).json({
          success: false,
          message: "Batch not found",
        });
      }

      userFilter.batch = targetBatch;
    }

    if (audience === "Department") {
      if (!targetDepartment) {
        return res.status(400).json({
          success: false,
          message: "Please select a department",
        });
      }

      const department = await Department.findOne({
        name: targetDepartment,
      });

      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      userFilter.department = targetDepartment;
    }

    if (audience === "Selected") {
      if (!Array.isArray(selectedUsers) || selectedUsers.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one intern",
        });
      }

      userFilter._id = { $in: selectedUsers };
    }

    const interns = await User.find(userFilter).select("_id");

    if (interns.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active interns found for this audience",
      });
    }

    const publishDate = publishAt
      ? new Date(publishAt)
      : new Date();

    const expiryDate = expiresAt ? new Date(expiresAt) : null;

    if (Number.isNaN(publishDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid publish date",
      });
    }

    if (expiryDate && Number.isNaN(expiryDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid expiry date",
      });
    }

    if (expiryDate && expiryDate <= publishDate) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be after publish date",
      });
    }

    const isPublished = publishDate <= new Date();

    const announcement = await Announcement.create({
      title,
      body,
      audience,
      targetBatch: audience === "Batch" ? targetBatch : "",
      targetDepartment:
        audience === "Department" ? targetDepartment : "",
      selectedUsers: audience === "Selected" ? selectedUsers : [],
      publishAt: publishDate,
      expiresAt: expiryDate,
      status: isPublished ? "Published" : "Scheduled",
      createdBy: req.user._id,
    });

    // Send in-app notifications only for immediate publishing
    if (isPublished) {
      const notifications = interns.map((intern) => ({
        user: intern._id,
        title,
        message: body,
        type: "Announcement",
        link: "/announcements",
      }));

      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      success: true,
      message: isPublished
        ? "Announcement published successfully"
        : "Announcement scheduled successfully",
      announcement,
      notifiedInterns: isPublished ? interns.length : 0,
    });
  } catch (error) {
    console.error("Create announcement error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create announcement",
    });
  }
};

// GET ALL ANNOUNCEMENTS (ADMIN)
exports.getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      announcements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch announcements",
    });
  }
};
