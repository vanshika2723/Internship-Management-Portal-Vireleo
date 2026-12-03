
const express = require("express");
const router = express.Router();

const {
  registerIntern,
  loginUser,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration & Login
router.post("/register", registerIntern);
router.post("/login", loginUser);

// Forgot & Reset Password
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password/:token", resetPassword);

// Protected Routes
router.get("/me", protect, getMe);
router.patch("/change-password", protect, changePassword);

module.exports = router;
