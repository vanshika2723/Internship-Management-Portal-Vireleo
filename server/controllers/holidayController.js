
const mongoose = require("mongoose");
const Holiday = require("../models/Holiday");

// Validate YYYY-MM-DD and convert to UTC date
const parseHolidayDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return null;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }

  return parsed;
};

// GET ALL HOLIDAYS
const getAllHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find()
      .populate("createdBy", "fullName email")
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      holidays,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch holidays",
      error: error.message,
    });
  }
};

// CREATE HOLIDAY
const createHoliday = async (req, res) => {
  try {
    const { title, date, description, type } = req.body;

    if (!title?.trim() || !date) {
      return res.status(400).json({
        success: false,
        message: "Holiday title and date are required",
      });
    }

    const holidayDate = parseHolidayDate(date);

    if (!holidayDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format",
      });
    }

    const validTypes = ["Public", "Company", "Optional"];

    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid holiday type",
      });
    }

    const existingHoliday = await Holiday.findOne({
      date: holidayDate,
    });

    if (existingHoliday) {
      return res.status(409).json({
        success: false,
        message: "A holiday already exists on this date",
      });
    }

    const holiday = await Holiday.create({
      title: title.trim(),
      date: holidayDate,
      description: description?.trim() || "",
      type: type || "Company",
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Holiday added successfully",
      holiday,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A holiday already exists on this date",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create holiday",
      error: error.message,
    });
  }
};

// UPDATE HOLIDAY
const updateHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, date, description, type } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid holiday ID",
      });
    }

    const holiday = await Holiday.findById(id);

    if (!holiday) {
      return res.status(404).json({
        success: false,
        message: "Holiday not found",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Holiday title cannot be empty",
        });
      }

      holiday.title = title.trim();
    }

    if (date !== undefined) {
      const holidayDate = parseHolidayDate(date);

      if (!holidayDate) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date in YYYY-MM-DD format",
        });
      }

      const duplicate = await Holiday.findOne({
        date: holidayDate,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "A holiday already exists on this date",
        });
      }

      holiday.date = holidayDate;
    }

    if (description !== undefined) {
      holiday.description = description.trim();
    }

    if (type !== undefined) {
      if (!["Public", "Company", "Optional"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid holiday type",
        });
      }

      holiday.type = type;
    }

    await holiday.save();

    res.status(200).json({
      success: true,
      message: "Holiday updated successfully",
      holiday,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A holiday already exists on this date",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update holiday",
      error: error.message,
    });
  }
};

// DELETE HOLIDAY
const deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid holiday ID",
      });
    }

    const holiday = await Holiday.findById(id);

    if (!holiday) {
      return res.status(404).json({
        success: false,
        message: "Holiday not found",
      });
    }

    await holiday.deleteOne();

    res.status(200).json({
      success: true,
      message: "Holiday deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete holiday",
      error: error.message,
    });
  }
};

module.exports = {
  getAllHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday,
};
