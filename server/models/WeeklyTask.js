
const mongoose = require("mongoose");

// Daily task schema
const dailyTaskSchema = new mongoose.Schema(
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

    expectedOutcome: {
      type: String,
      default: "",
    },

    dueAt: {
      type: Date,
      default: null,
    },

    mandatory: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

// Weekly requirements schema
const weeklyRequirementSchema = new mongoose.Schema(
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

    dueAt: {
      type: Date,
      default: null,
    },

    allowedFileTypes: {
      type: [String],
      default: [],
    },

    maxFileSizeMB: {
      type: Number,
      default: 5,
      min: 1,
    },

    allowUrl: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

// Evaluation rubric schema
const evaluationSchema = new mongoose.Schema(
  {
    criteria: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    weight: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  { _id: true }
);

// Reminder schema
const reminderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "",
    },

    message: {
      type: String,
      default: "",
    },

    daysBeforeDeadline: {
      type: Number,
      default: 1,
      min: 0,
    },

    enabled: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const weeklyTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    weekNumber: {
      type: Number,
      default: null,
      min: 1,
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

    instructions: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    // Assignment configuration
    assignmentType: {
      type: String,
      enum: ["Selected", "Department", "Batch", "All"],
      default: "Selected",
    },

    targetDepartments: {
      type: [String],
      default: [],
    },

    targetBatches: {
      type: [String],
      default: [],
    },

    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Monday to Friday tasks
    dailyTasks: {
      type: [dailyTaskSchema],
      default: [],
    },

    // Weekly submission checklist
    weeklyRequirements: {
      type: [weeklyRequirementSchema],
      default: [],
    },

    // Evaluation configuration
    evaluationCriteria: {
      type: [evaluationSchema],
      default: [],
    },

    completionCriteria: {
      type: String,
      default: "",
    },

    reviewerNotes: {
      type: String,
      default: "",
    },

    // Friday demonstration configuration
    videoSettings: {
      expectedDurationMinutes: {
        type: Number,
        default: 5,
        min: 1,
      },

      allowedFileTypes: {
        type: [String],
        default: ["mp4", "mov", "webm"],
      },

      maxFileSizeMB: {
        type: Number,
        default: 100,
        min: 1,
      },

      allowPrivateLinks: {
        type: Boolean,
        default: false,
      },
    },

    // Notification configuration
    announcementText: {
      type: String,
      default: "",
    },

    reminders: {
      type: [reminderSchema],
      default: [],
    },

    gracePeriodHours: {
      type: Number,
      default: 0,
      min: 0,
    },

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
