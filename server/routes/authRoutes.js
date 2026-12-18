
const express = require("express");

const {
  registerUser,
  loginUser,
  getCurrentUser,
  adminTest,
} = require("../controllers/authController");

const router = express.Router();
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
// Register a new user.
router.post("/register", registerUser);

// Login an existing user.
router.post("/login", loginUser);
// Get the currently authenticated user.
router.get("/me", protect, getCurrentUser);
// Admin-only test endpoint.
router.get("/admin", protect, authorizeRoles("admin"), adminTest);
module.exports = router;
