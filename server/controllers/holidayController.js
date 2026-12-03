const Holiday = require("../models/Holiday");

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
    const { title, date, description } = req.body;

    if (!title || !date) {
      return res.status(400).json({
        success: false,
        message: "Holiday title and date are required",
      });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date",
      });
    }

    const holidayDate = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(holidayDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid holiday date",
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
      createdBy: req.user.id,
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

// DELETE HOLIDAY
const deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);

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
  deleteHoliday,
};