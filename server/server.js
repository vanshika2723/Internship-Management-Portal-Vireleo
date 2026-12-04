
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const cloudinary = require("./config/cloudinary");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const learningResourceRoutes = require("./routes/learningResourceRoutes");
const {
  startAttendanceScheduler,

} = require("./jobs/attendanceScheduler");
const {
  startMissingRequirementScheduler,
} = require("./jobs/missingRequirementScheduler");
const {
  startWeeklyDeadlineScheduler,
} = require("./jobs/weeklyDeadlineScheduler");
const {
  startDailyReportScheduler,
} = require("./jobs/dailyReportScheduler");
const profileRoutes = require("./routes/profileRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dailyReportRoutes = require("./routes/dailyReportRoutes");
const weeklyTaskRoutes = require("./routes/weeklyTaskRoutes");
const taskSubmissionRoutes = require("./routes/taskSubmissionRoutes");
const weeklyProgressRoutes = require("./routes/weeklyProgressRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const attendanceCorrectionRoutes = require("./routes/attendanceCorrectionRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const performanceReviewRoutes = require("./routes/performanceReviewRoutes");
const offerLetterRoutes = require("./routes/offerLetterRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const batchRoutes = require("./routes/batchRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const holidayRoutes = require("./routes/holidayRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");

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
app.use("/api/announcements", announcementRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/learning-resources", learningResourceRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/offer-letters", offerLetterRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/holidays", holidayRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/audit-logs", auditLogRoutes);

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
await testCloudinary();

startAttendanceScheduler();
startDailyReportScheduler();
startWeeklyDeadlineScheduler();
startMissingRequirementScheduler();

app.listen(PORT, () => {
  console.log(`VIRELEO Backend running on http://localhost:${PORT}`);
});

   
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};
const testCloudinary = async () => {
  try {
    const result = await cloudinary.api.ping();
    console.log("Cloudinary Connected Successfully:", result);
  } catch (error) {
    console.error("Cloudinary Authentication Failed:", {
      message: error.message,
      status: error.http_code,
    });
  }
};
startServer();
