
const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    body: {
      type: String,
      required: true,
      trim: true,
    },

    // Announcement audience
    audience: {
      type: String,
      enum: ["All", "Batch", "Department", "Selected"],
      required: true,
    },

    // Used when audience is Batch
    targetBatch: {
      type: String,
      default: "",
      trim: true,
    },

    // Used when audience is Department
    targetDepartment: {
      type: String,
      default: "",
      trim: true,
    },

    // Used when audience is Selected
    selectedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Announcement publish date/time
    publishAt: {
      type: Date,
      default: Date.now,
    },

    // Optional expiry date
    expiresAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Draft", "Scheduled", "Published", "Expired"],
      default: "Published",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes
announcementSchema.index({ audience: 1, status: 1 });
announcementSchema.index({ publishAt: 1, expiresAt: 1 });

module.exports = mongoose.model("Announcement", announcementSchema);
