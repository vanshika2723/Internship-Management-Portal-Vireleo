
const express = require("express");
const router = express.Router();

const {
  registerIntern,
  loginUser,
  getMe,
  changePassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration
router.post("/register", registerIntern);

// Login
router.post("/login", loginUser);

// Get logged-in user profile
router.get("/me", protect, getMe);

// Change Password
router.patch("/change-password", protect, changePassword);

module.exports = router;
