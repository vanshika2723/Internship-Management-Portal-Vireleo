
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

 
type: {
  type: String,
  enum: [
    "General",
    "Task",
    "Task Assignment",
    "Attendance",
    "Daily Report",
    "Weekly Progress",
    "Weekly Deadline",
    "Missing Requirement",
    "Weekly Approval",
    "Trial",
    "Offer Letter",
    "Certificate",
    "Performance Feedback",
    "Announcement",
  ],
  default: "General",
},


    link: {
      type: String,
      default: "",
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
