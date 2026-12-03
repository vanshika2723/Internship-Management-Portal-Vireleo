
const express = require("express");
const router = express.Router();

const {
  createDepartment,
  getDepartments,
  updateDepartment,
  toggleDepartmentStatus,
} = require("../controllers/departmentController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Admin-only access
router.use(protect, authorizeRoles("Admin"));

// Department APIs
router.post("/", createDepartment);
router.get("/", getDepartments);
router.put("/:id", updateDepartment);
router.patch("/:id/status", toggleDepartmentStatus);

module.exports = router;
