
const mongoose = require("mongoose");

const statusEventSchema = new mongoose.Schema(
  {
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Report",
      required: [true, "Report reference is required"],
    },

    previousStatus: {
      type: String,
      enum: ["pending", "in-progress", "resolved", "rejected"],
      default: null,
    },

    newStatus: {
      type: String,
      required: [true, "New status is required"],
      enum: ["pending", "in-progress", "resolved", "rejected"],
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    note: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

statusEventSchema.index({ report: 1, createdAt: -1 });

module.exports =
  mongoose.models.StatusEvent ||
  mongoose.model("StatusEvent", statusEventSchema);
