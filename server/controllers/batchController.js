
const Batch = require("../models/Batch");

// CREATE BATCH
exports.createBatch = async (req, res) => {
  try {
    const { name, startDate, endDate } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({
        message: "Name, start date and end date are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        message: "Please provide valid dates. End date must be after start date.",
      });
    }

    const existingBatch = await Batch.findOne({
      name: name.trim(),
    });

    if (existingBatch) {
      return res.status(400).json({
        message: "Batch already exists",
      });
    }

    const batch = await Batch.create({
      name: name.trim(),
      startDate: start,
      endDate: end,
    });

    res.status(201).json({
      message: "Batch created successfully",
      batch,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating batch",
      error: error.message,
    });
  }
};

// GET ALL BATCHES
exports.getBatches = async (req, res) => {
  try {
    const batches = await Batch.find().sort({ createdAt: -1 });

    res.status(200).json({
      batches,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching batches",
      error: error.message,
    });
  }
};

// UPDATE BATCH
exports.updateBatch = async (req, res) => {
  try {
    const { name, startDate, endDate } = req.body;

    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({
        message: "Batch not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Batch name cannot be empty",
        });
      }

      const existingBatch = await Batch.findOne({
        name: name.trim(),
        _id: { $ne: batch._id },
      });

      if (existingBatch) {
        return res.status(400).json({
          message: "Batch name already exists",
        });
      }

      batch.name = name.trim();
    }

    const newStartDate =
      startDate !== undefined ? new Date(startDate) : batch.startDate;

    const newEndDate =
      endDate !== undefined ? new Date(endDate) : batch.endDate;

    if (
      Number.isNaN(newStartDate.getTime()) ||
      Number.isNaN(newEndDate.getTime()) ||
      newEndDate <= newStartDate
    ) {
      return res.status(400).json({
        message: "Please provide valid dates. End date must be after start date.",
      });
    }

    batch.startDate = newStartDate;
    batch.endDate = newEndDate;

    await batch.save();

    res.status(200).json({
      message: "Batch updated successfully",
      batch,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating batch",
      error: error.message,
    });
  }
};

// TOGGLE BATCH STATUS
exports.toggleBatchStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Active or Inactive",
      });
    }

    const batch = await Batch.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!batch) {
      return res.status(404).json({
        message: "Batch not found",
      });
    }

    res.status(200).json({
      message: "Batch status updated successfully",
      batch,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating batch status",
      error: error.message,
    });
  }
};
