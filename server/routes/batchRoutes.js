
const express = require("express");
const router = express.Router();

const {
  createBatch,
  getBatches,
  updateBatch,
  toggleBatchStatus,
} = require("../controllers/batchController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("Admin"));

router.post("/", createBatch);
router.get("/", getBatches);
router.put("/:id", updateBatch);
router.patch("/:id/status", toggleBatchStatus);

module.exports = router;
