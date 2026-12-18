
const { z } = require("zod");

// Validate data when a user creates a report.
const createReportSchema = z.object({
  title: z.string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(150, "Title cannot exceed 150 characters"),

  description: z.string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(5000, "Description cannot exceed 5000 characters"),

  category: z.enum(
    ["accessibility", "infrastructure", "safety", "other"],
    {
      error: "Please select a valid report category",
    }
  ),

  location: z.object({
    address: z.string()
      .trim()
      .max(300, "Address cannot exceed 300 characters")
      .optional(),

    latitude: z.number()
      .min(-90, "Latitude must be at least -90")
      .max(90, "Latitude cannot exceed 90")
      .optional(),

    longitude: z.number()
      .min(-180, "Longitude must be at least -180")
      .max(180, "Longitude cannot exceed 180")
      .optional(),
  }).optional(),
});

// Validate data when a user updates an existing report.
const updateReportSchema = z.object({
  title: z.string()
    .trim()
    .min(3)
    .max(150)
    .optional(),

  description: z.string()
    .trim()
    .min(10)
    .max(5000)
    .optional(),

  category: z.enum(
    ["accessibility", "infrastructure", "safety", "other"]
  ).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided for update",
  }
);

// Validate status changes by administrators.
const updateStatusSchema = z.object({
  status: z.enum(
    ["pending", "in-progress", "resolved", "rejected"],
    {
      error: "Please provide a valid report status",
    }
  ),
});

module.exports = {
  createReportSchema,
  updateReportSchema,
  updateStatusSchema,
};
