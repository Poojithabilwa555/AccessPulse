
const express = require("express");

const {
  createReport,
  getReports,
  getReportById,
  updateReport,
} = require("../controllers/reportController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create a report.
router.post("/", protect, createReport);

// Get all reports.
router.get("/", protect, getReports);

// Get a single report by ID.
router.get("/:id", protect, getReportById);

// Update a report.
router.put("/:id", protect, updateReport);

module.exports = router;
