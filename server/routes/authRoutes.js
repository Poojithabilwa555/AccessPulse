
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
  registerUser,
  loginUser,
  getCurrentUser,
  adminTest,
} = require("../controllers/authController");

const router = express.Router();
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});
// Register a new user.
router.post("/register", authAttemptLimiter, registerUser);

// Login an existing user.
router.post("/login", authAttemptLimiter, loginUser);
// Get the currently authenticated user.
router.get("/me", protect, getCurrentUser);
// Admin-only test endpoint.
router.get("/admin", protect, authorizeRoles("admin"), adminTest);
module.exports = router;
