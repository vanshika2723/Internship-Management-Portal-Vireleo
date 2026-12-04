const express = require("express");
const router = express.Router();

const {
  getLearningResources,
  getResourceCategories,
  createLearningResource,
  updateLearningResource,
  deleteLearningResource,
} = require("../controllers/learningResourceController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All resource routes require authentication
router.use(protect);

// Admin and Intern
router.get(
  "/",
  authorizeRoles("Admin", "Intern"),
  getLearningResources
);

router.get(
  "/categories",
  authorizeRoles("Admin", "Intern"),
  getResourceCategories
);

// Admin only
router.post(
  "/",
  authorizeRoles("Admin"),
  createLearningResource
);

router.patch(
  "/:id",
  authorizeRoles("Admin"),
  updateLearningResource
);

router.delete(
  "/:id",
  authorizeRoles("Admin"),
  deleteLearningResource
);

module.exports = router;