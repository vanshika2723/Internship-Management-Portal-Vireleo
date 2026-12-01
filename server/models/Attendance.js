const mongoose = require("mongoose");

const correctionSchema = new mongoose.Schema(
  {
    correctedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    oldValues: {
      clockInAt: Date,
      clockOutAt: Date,
      status: String,
      durationMinutes: Number,
    },

    newValues: {
      clockInAt: Date,
      clockOutAt: Date,
      status: String,
      durationMinutes: Number,
    },

    correctedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const attendanceSchema = new mongoose.Schema(
  {
    internId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dateKey: {
      type: String,
      required: true,
    },

    clockInAt: {
      type: Date,
      default: null,
    },

    clockOutAt: {
      type: Date,
      default: null,
    },

    durationMinutes: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Present", "Late", "Incomplete", "Absent"],
      default: "Incomplete",
    },

    correctionHistory: [correctionSchema],
  },
  {
    timestamps: true,
  }
);

// One attendance record per intern per day
attendanceSchema.index(
  { internId: 1, dateKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);