
const Settings = require("../models/Settings");
const logAudit = require("../utils/auditLogger");

// Get Settings
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ key: "global" });

    if (!settings) {
      settings = await Settings.create({ key: "global" });
    }

    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch settings",
      error: error.message,
    });
  }
};

// Update Settings
const updateSettings = async (req, res) => {
  try {
    const {
      attendance,
      notificationTemplates,
      branding,
      internshipPolicy,
    } = req.body;

    const allowedFields = {
      attendance: [
        "reportingTime",
        "gracePeriodMinutes",
        "markLateAfterGracePeriod",
      ],
      notificationTemplates: [
        "welcome",
        "lateAttendance",
        "dailyReportReminder",
        "weeklyProgressReminder",
        "announcement",
      ],
      branding: [
        "portalName",
        "logoUrl",
        "primaryColor",
        "supportEmail",
      ],
      internshipPolicy: [
        "policyTitle",
        "policyContent",
        "policyDocumentUrl",
      ],
    };

    const sections = {
      attendance,
      notificationTemplates,
      branding,
      internshipPolicy,
    };

    const updateFields = {};
    const before = {};

    // Get existing settings before updating
    const existingSettings = await Settings.findOne({ key: "global" });

    for (const [section, values] of Object.entries(sections)) {
      if (!values || typeof values !== "object" || Array.isArray(values)) {
        continue;
      }

      for (const field of allowedFields[section]) {
        if (Object.prototype.hasOwnProperty.call(values, field)) {
          updateFields[`${section}.${field}`] = values[field];

          before[section] = before[section] || {};

          before[section][field] =
            existingSettings?.[section]?.[field] ?? null;
        }
      }
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings provided",
      });
    }

    updateFields.updatedBy = req.user._id;

    const settings = await Settings.findOneAndUpdate(
      { key: "global" },
      {
        $set: updateFields,
        $setOnInsert: { key: "global" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Prepare updated values for audit log
    const after = {};

    for (const section of Object.keys(before)) {
      after[section] = {};

      for (const field of Object.keys(before[section])) {
        after[section][field] = settings[section]?.[field] ?? null;
      }
    }

    // Save audit record
    await logAudit({
      actorId: req.user._id,
      action: "UPDATE_SETTINGS",
      entityType: "Settings",
      entityId: settings._id,
      before,
      after,
      reason: "Admin updated portal settings",
    });

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update Settings Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update settings",
      error: error.message,
    });
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
