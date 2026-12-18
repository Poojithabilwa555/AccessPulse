
const mongoose = require("mongoose");
const Report = require("../models/Report");
const StatusEvent = require("../models/StatusEvent");

const {
  createReportSchema,
  updateReportSchema,
  updateStatusSchema,
} = require("../validators/reportValidator");

// CREATE A NEW REPORT
const createReport = async (req, res, next) => {
  try {
    const validation = createReportSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Report validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const {
      title,
      description,
      category,
      location,
    } = validation.data;

    const report = await Report.create({
      title,
      description,
      category,
      location,
      reportedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Report created successfully",
      report,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL REPORTS
const getReports = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { reportedBy: req.user._id };

    const reports = await Report.find(filter)
      .populate("reportedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    next(error);
  }
};

// GET A SINGLE REPORT BY ID
const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
    }

    const report = await Report.findById(id)
      .populate("reportedBy", "name email");

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const isOwner =
      report.reportedBy._id.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this report",
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE AN EXISTING REPORT
const updateReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId.
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
    }

    // Validate incoming update data.
    const validation = updateReportSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Report validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // Find the report.
    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    // Check ownership or administrator privileges.
    const isOwner =
      report.reportedBy.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this report",
      });
    }

    // Update only validated fields.
    Object.assign(report, validation.data);

    await report.save();

    return res.status(200).json({
      success: true,
      message: "Report updated successfully",
      report,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE REPORT STATUS AND RECORD HISTORY
const updateReportStatus = async (req, res, next) => {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
    }

    const validation = updateStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Status validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    session = await mongoose.startSession();

    let updatedReport;
    let statusChanged = false;

    await session.withTransaction(async () => {
      const report = await Report.findById(id).session(session);

      if (!report) {
        const error = new Error("Report not found");
        error.status = 404;
        throw error;
      }

      const previousStatus = report.status;
      const newStatus = validation.data.status;
      updatedReport = report;

      if (previousStatus === newStatus) {
        return;
      }

      report.status = newStatus;
      await report.save({ session });

      await StatusEvent.create(
        [
          {
            report: report._id,
            previousStatus,
            newStatus,
            changedBy: req.user._id,
          },
        ],
        { session },
      );

      updatedReport = report;
      statusChanged = true;
    });

    return res.status(200).json({
      success: true,
      message: statusChanged
        ? "Report status updated successfully"
        : "Report already has this status",
      report: updatedReport,
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET STATUS HISTORY FOR A REPORT
const getReportHistory = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const isOwner = report.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this report history",
      });
    }

    const history = await StatusEvent.find({ report: report._id })
      .populate("changedBy", "name role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    next(error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createReport,
  getReports,
  getReportById,
  updateReport,
  updateReportStatus,
  getReportHistory,
};
