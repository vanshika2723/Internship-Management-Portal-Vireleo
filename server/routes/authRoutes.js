
const express = require("express");
const router = express.Router();

const {
  registerIntern,
  loginUser,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration
router.post("/register", registerIntern);

// Login
router.post("/login", loginUser);

// Get logged-in user profile
router.get("/me", protect, getMe);

module.exports = router;
