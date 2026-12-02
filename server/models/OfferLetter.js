
const mongoose = require("mongoose");

const offerLetterSchema = new mongoose.Schema(
  {
    internId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    referenceNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    internName: {
      type: String,
      required: true,
      trim: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    internshipType: {
      type: String,
      required: true,
      trim: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    expectedEndDate: {
      type: Date,
      default: null,
    },

    internshipDuration: {
      type: String,
      required: true,
      trim: true,
    },

    terms: {
      type: String,
      required: true,
      trim: true,
    },

    authorizedSignatory: {
      type: String,
      required: true,
      trim: true,
    },

    documentPath: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Issued", "Revoked"],
      default: "Issued",
    },

    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    issuedAt: {
      type: Date,
      default: Date.now,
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
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OfferLetter", offerLetterSchema);
