const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    finder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: [true, "Please describe identifying details to prove ownership"],
      trim: true,
      minlength: [5, "Claim message must be at least 5 characters"],
      maxlength: [600, "Claim message cannot exceed 600 characters"],
    },
    contactInfo: {
      type: String,
      trim: true,
      maxlength: [120, "Contact info cannot exceed 120 characters"],
      default: "",
    },
    isUrgent: {
      type: Boolean,
      default: false,
    },
    urgentReason: {
      type: String,
      trim: true,
      maxlength: [300, "Urgency reason cannot exceed 300 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ finder: 1, status: 1 });

module.exports = mongoose.model("Claim", claimSchema);
