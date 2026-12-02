const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      enum: ["Intern", "Admin"],
      default: "Intern",
    },

    accountStatus: {
      type: String,
      enum: ["Pending Approval", "Active", "Suspended", "Deactivated"],
      default: "Pending Approval",
    },

    phone: {
      type: String,
      default: "",
    },

    university: {
      type: String,
      default: "",
    },

    department: {
      type: String,
      default: "",
    },

    batch: {
      type: String,
      default: "",
    },

    supervisor: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      default: null,
    },

    internshipDuration: {
      type: String,
      default: "",
    },
completedWeeks: {
  type: Number,
  default: 0,
  min: 0,
},
    githubProfile: {
      type: String,
      default: "",
    },

    linkedinProfile: {
      type: String,
      default: "",
    },

    // Internship Status
    internshipStatus: {
      type: String,
      enum: ["Ongoing", "Completed", "Extended", "Withdrawn", "Terminated"],
      default: "Ongoing",
    },

    // Internship Completion Date
    completionDate: {
      type: Date,
      default: null,
    },

    // Final Admin Approval
    completionApproved: {
      type: Boolean,
      default: false,
    },

    completionApprovedAt: {
      type: Date,
      default: null,
    },

    completionApprovedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Admin Remarks
    completionRemarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Compare login password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);