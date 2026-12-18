
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Report title is required"],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Report description is required"],
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    category: {
      type: String,
      required: [true, "Report category is required"],
      enum: [
        "accessibility",
        "infrastructure",
        "safety",
        "other",
      ],
    },

    status: {
      type: String,
      enum: ["pending", "in-progress", "resolved", "rejected"],
      default: "pending",
    },

    location: {
      address: {
        type: String,
        trim: true,
        maxlength: 300,
      },
      latitude: {
        type: Number,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
      },
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Report creator is required"],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ category: 1 });

module.exports =
  mongoose.models.Report || mongoose.model("Report", reportSchema);
