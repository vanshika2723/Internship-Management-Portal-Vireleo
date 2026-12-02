
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dailyReportRoutes = require("./routes/dailyReportRoutes");
const weeklyTaskRoutes = require("./routes/weeklyTaskRoutes");
const taskSubmissionRoutes = require("./routes/taskSubmissionRoutes");
const weeklyProgressRoutes = require("./routes/weeklyProgressRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const attendanceCorrectionRoutes = require("./routes/attendanceCorrectionRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const performanceReviewRoutes = require("./routes/performanceReviewRoutes");
const offerLetterRoutes = require("./routes/offerLetterRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/daily-reports", dailyReportRoutes);
app.use("/api/weekly-tasks", weeklyTaskRoutes);
app.use("/api/task-submissions", taskSubmissionRoutes);
app.use("/api/weekly-progress", weeklyProgressRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/attendance-corrections", attendanceCorrectionRoutes);
app.use("/api/performance-reviews", performanceReviewRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/offer-letters", offerLetterRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "VIRELEO Internship Portal API is running",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "VIRELEO Internship Management Portal",
    timestamp: new Date().toISOString(),
  });
});

// Auth Routes
app.use("/api/auth", authRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`VIRELEO Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();
