const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    certificateId: {
      type: String,
      required: true,
      unique: true,
    },

    internName: {
      type: String,
      required: true,
    },

    department: {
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

    issueDate: {
      type: Date,
      default: Date.now,
    },

    skillsSummary: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Issued", "Revoked"],
      default: "Issued",
    },
authorizedSignatory: {
  type: String,
  required: true,
  trim: true,
},

revokedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},
    revokedAt: {
      type: Date,
      default: null,
    },

    revokeReason: {
      type: String,
      default: "",
    },

  issuedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Certificate", certificateSchema);