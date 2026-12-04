
const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    // Single global settings document
    key: {
      type: String,
      default: "global",
      unique: true,
    },

    // Late Attendance Rules
    attendance: {
      reportingTime: {
        type: String,
        default: "10:00",
      },

      gracePeriodMinutes: {
        type: Number,
        default: 0,
        min: 0,
      },

      markLateAfterGracePeriod: {
        type: Boolean,
        default: true,
      },
    },

    // Notification Templates
    notificationTemplates: {
      welcome: {
        type: String,
        default: "",
      },

      lateAttendance: {
        type: String,
        default: "",
      },

      dailyReportReminder: {
        type: String,
        default: "",
      },

      weeklyProgressReminder: {
        type: String,
        default: "",
      },

      announcement: {
        type: String,
        default: "",
      },
    },

    // Branding Settings
    branding: {
      portalName: {
        type: String,
        default: "VIRELEO Internship Management Portal",
        trim: true,
      },

      logoUrl: {
        type: String,
        default: "",
        trim: true,
      },

      primaryColor: {
        type: String,
        default: "#7C3AED",
        trim: true,
      },

      supportEmail: {
        type: String,
        default: "",
        trim: true,
      },
    },

    // Internship Policy Settings
    internshipPolicy: {
      policyTitle: {
        type: String,
        default: "Internship Policy",
        trim: true,
      },

      policyContent: {
        type: String,
        default: "",
      },

      policyDocumentUrl: {
        type: String,
        default: "",
        trim: true,
      },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Settings", settingsSchema);
