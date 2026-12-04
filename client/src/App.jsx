
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuditLogs from "./pages/admin/AuditLogs";
// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Public Pages
import Home from "./pages/public/Home";
import VerifyCertificate from "./pages/public/VerifyCertificate";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import InternLayout from "./components/layout/InternLayout";
import AdminLayout from "./components/layout/AdminLayout";

// Intern Pages
import Profile from "./pages/intern/Profile";
import InternDashboard from "./pages/intern/Dashboard";
import Attendance from "./pages/intern/Attendance";
import DailyReport from "./pages/intern/DailyReport";
import Tasks from "./pages/intern/Tasks";
import LeaveApplication from "./pages/intern/LeaveApplication";
import MyCertificates from "./pages/intern/MyCertificates";
import MyOfferLetter from "./pages/intern/MyOfferLetter";
import InternLearningResources from "./pages/intern/InternLearningResources";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AssignSupervisor from "./pages/admin/AssignSupervisor";
import LeaveManagement from "./pages/admin/LeaveManagement";
import InternManagement from "./pages/admin/InternManagement";
import DepartmentManagement from "./pages/admin/DepartmentManagement";
import WeeklyTasks from "./pages/admin/WeeklyTasks";
import DailyTaskReviews from "./pages/admin/DailyTaskReviews";
import DailyReportReviews from "./pages/admin/DailyReportReviews";
import AttendanceManagement from "./pages/admin/AttendanceManagement";
import AttendanceCorrections from "./pages/admin/AttendanceCorrections";
import WeeklyProgressReviews from "./pages/admin/WeeklyProgressReviews";
import Certificates from "./pages/admin/Certificates";
import CompletionApproval from "./pages/admin/CompletionApproval";
import TrialEvaluation from "./pages/admin/TrialEvaluation";
import OfferLetters from "./pages/admin/OfferLetters";
import BatchManagement from "./pages/admin/BatchManagement";

import Announcements from "./pages/admin/Announcements";
import LearningResources from "./pages/admin/LearningResources";
import Settings from "./pages/admin/Settings";

// Shared Pages
import PerformanceReviews from "./pages/PerformanceReviews";

// 404 Page
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-violet-600 mb-3">
          404
        </h1>

        <p className="text-xl font-semibold text-slate-800">
          Page Not Found
        </p>

        <p className="text-slate-500 mt-2 mb-6">
          The page you are looking for does not exist.
        </p>

        <a
          href="/"
          className="inline-block px-6 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition"
        >
          Back to Home
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* Certificate Verification */}
        <Route
          path="/verify-certificate"
          element={<VerifyCertificate />}
        />

        <Route
          path="/verify-certificate/:certificateId"
          element={<VerifyCertificate />}
        />

        {/* ================= INTERN PROTECTED ROUTES ================= */}

        <Route element={<ProtectedRoute allowedRole="Intern" />}>
          <Route path="/intern" element={<InternLayout />}>

            {/* Default Intern Route */}
            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            {/* Dashboard */}
            <Route
              path="dashboard"
              element={<InternDashboard />}
            />

            {/* Profile */}
            <Route
              path="profile"
              element={<Profile />}
            />

            {/* Attendance */}
            <Route
              path="attendance"
              element={<Attendance />}
            />

            {/* Daily Report */}
            <Route
              path="daily-report"
              element={<DailyReport />}
            />

            {/* Tasks */}
            <Route
              path="tasks"
              element={<Tasks />}
            />

            {/* Leave Application */}
            <Route
              path="leave"
              element={<LeaveApplication />}
            />

            {/* Performance */}
            <Route
              path="performance"
              element={<PerformanceReviews />}
            />

            {/* Certificates */}
            <Route
              path="certificates"
              element={<MyCertificates />}
            />

            {/* Offer Letter */}
            <Route
              path="offer-letter"
              element={<MyOfferLetter />}
            />

            {/* Learning Resources */}
            <Route
              path="learning-resources"
              element={<InternLearningResources />}
            />

          </Route>
        </Route>

        {/* ================= ADMIN PROTECTED ROUTES ================= */}

        <Route element={<ProtectedRoute allowedRole="Admin" />}>
          <Route path="/admin" element={<AdminLayout />}>

            {/* Default Admin Route */}
            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            {/* Dashboard */}
            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            {/* Weekly Tasks */}
            <Route
              path="weekly-tasks"
              element={<WeeklyTasks />}
            />

            {/* Daily Task Reviews */}
            <Route
              path="daily-task-reviews"
              element={<DailyTaskReviews />}
            />

            {/* Daily Report Reviews */}
            <Route
              path="daily-report-reviews"
              element={<DailyReportReviews />}
            />

            {/* Intern Management */}
            <Route
              path="interns"
              element={<InternManagement />}
            />

            {/* Department Management */}
            <Route
              path="departments"
              element={<DepartmentManagement />}
            />

            {/* Batch Management */}
            <Route
              path="batches"
              element={<BatchManagement />}
            />

            {/* Assign Supervisor */}
            <Route
              path="assign-supervisor"
              element={<AssignSupervisor />}
            />

            {/* Attendance Management */}
            <Route
              path="attendance"
              element={<AttendanceManagement />}
            />

          

            {/* Weekly Progress Reviews */}
            <Route
              path="weekly-progress-reviews"
              element={<WeeklyProgressReviews />}
            />

            {/* Attendance Corrections */}
            <Route
              path="attendance-corrections"
              element={<AttendanceCorrections />}
            />

            {/* Leave Management */}
            <Route
              path="leaves"
              element={<LeaveManagement />}
            />

            {/* Performance Reviews */}
            <Route
              path="performance-reviews"
              element={<PerformanceReviews />}
            />

            {/* Certificates */}
            <Route
              path="certificates"
              element={<Certificates />}
            />

            {/* Completion Approval */}
            <Route
              path="completion-approval"
              element={<CompletionApproval />}
            />

            {/* Trial Evaluation */}
            <Route
              path="trial-evaluation"
              element={<TrialEvaluation />}
            />

            {/* Offer Letters */}
            <Route
              path="offer-letters"
              element={<OfferLetters />}
            />

            {/* Announcements */}
            <Route
              path="announcements"
              element={<Announcements />}
            />

            {/* Learning Resources */}
            <Route
              path="learning-resources"
              element={<LearningResources />}
            />

            {/* Admin Settings */}
            <Route
              path="settings"
              element={<Settings />}
            />
            {/* Audit Logs */}
<Route
  path="audit-logs"
  element={<AuditLogs />}
/>

          </Route>
        </Route>

        {/* ================= 404 ROUTE ================= */}

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}
