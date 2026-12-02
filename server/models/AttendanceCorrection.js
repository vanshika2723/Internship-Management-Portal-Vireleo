const mongoose = require("mongoose");

const attendanceCorrectionSchema = new mongoose.Schema(
  {
    internId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    attendanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attendance",
      required: true,
    },

    correctionType: {
      type: String,
      enum: ["Missing Clock-In", "Missing Clock-Out", "Incorrect Time"],
      required: true,
    },

    attendanceDate: {
      type: Date,
      required: true,
    },

    originalClockIn: {
      type: Date,
      default: null,
    },

    originalClockOut: {
      type: Date,
      default: null,
    },

    requestedClockIn: {
      type: Date,
      default: null,
    },

    requestedClockOut: {
      type: Date,
      default: null,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    adminComment: {
      type: String,
      default: "",
      trim: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    auditHistory: [
      {
        action: {
          type: String,
          required: true,
        },

        performedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        details: {
          type: String,
          default: "",
        },

        performedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "AttendanceCorrection",
  attendanceCorrectionSchema
);