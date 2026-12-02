
const mongoose = require("mongoose");

const weeklyTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    weekLabel: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    dailyTasks: [
      {
        day: {
          type: String,
          enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          required: true,
        },

        title: {
          type: String,
          required: true,
          trim: true,
        },

        description: {
          type: String,
          default: "",
        },

        mandatory: {
          type: Boolean,
          default: true,
        },
      },
    ],

    // Configurable weekly deliverables checklist
    weeklyRequirements: [
      {
        requirementType: {
          type: String,
          enum: [
            "githubUrl",
            "liveProjectUrl",
            "fridayVideo",
            "linkedinPost",
            "custom",
          ],
          required: true,
        },

        title: {
          type: String,
          required: true,
          trim: true,
        },

        description: {
          type: String,
          default: "",
        },

        isMandatory: {
          type: Boolean,
          default: true,
        },
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Archived"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WeeklyTask", weeklyTaskSchema);
