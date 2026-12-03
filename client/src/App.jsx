
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import Home from "./pages/public/Home";
import VerifyCertificate from "./pages/public/VerifyCertificate";

import ProtectedRoute from "./components/ProtectedRoute";

import Profile from "./pages/intern/Profile";
import InternDashboard from "./pages/intern/Dashboard";
import InternLayout from "./components/layout/InternLayout";
import Attendance from "./pages/intern/Attendance";
import DailyReport from "./pages/intern/DailyReport";
import Tasks from "./pages/intern/Tasks";
import LeaveApplication from "./pages/intern/LeaveApplication";
import MyCertificates from "./pages/intern/MyCertificates";
import MyOfferLetter from "./pages/intern/MyOfferLetter";

import AdminLayout from "./components/layout/AdminLayout";
import LeaveManagement from "./pages/admin/LeaveManagement";
import InternManagement from "./pages/admin/InternManagement";
import WeeklyTasks from "./pages/admin/WeeklyTasks";
import AdminDashboard from "./pages/admin/Dashboard";
import DailyTaskReviews from "./pages/admin/DailyTaskReviews";
import AttendanceManagement from "./pages/admin/AttendanceManagement";
import AttendanceCorrections from "./pages/admin/AttendanceCorrections";
import WeeklyProgressReviews from "./pages/admin/WeeklyProgressReviews";
import Certificates from "./pages/admin/Certificates";
import CompletionApproval from "./pages/admin/CompletionApproval";
import TrialEvaluation from "./pages/admin/TrialEvaluation";
import OfferLetters from "./pages/admin/OfferLetters";

import PerformanceReviews from "./pages/PerformanceReviews";

function NotFound() {
  return <div>404 - Page Not Found</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Password Reset Routes */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Certificate Verification */}
        <Route
          path="/verify-certificate"
          element={<VerifyCertificate />}
        />

        <Route
          path="/verify-certificate/:certificateId"
          element={<VerifyCertificate />}
        />

        {/* Intern Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="Intern" />}>
          <Route path="/intern" element={<InternLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<InternDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="daily-report" element={<DailyReport />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="leave" element={<LeaveApplication />} />
            <Route path="performance" element={<PerformanceReviews />} />
            <Route path="certificates" element={<MyCertificates />} />
            <Route path="offer-letter" element={<MyOfferLetter />} />
          </Route>
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="Admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="weekly-tasks" element={<WeeklyTasks />} />
            <Route path="daily-task-reviews" element={<DailyTaskReviews />} />
            <Route path="interns" element={<InternManagement />} />
            <Route path="attendance" element={<AttendanceManagement />} />

            <Route
              path="weekly-progress-reviews"
              element={<WeeklyProgressReviews />}
            />

            <Route
              path="attendance-corrections"
              element={<AttendanceCorrections />}
            />

            <Route path="leaves" element={<LeaveManagement />} />

            <Route
              path="performance-reviews"
              element={<PerformanceReviews />}
            />

            <Route path="certificates" element={<Certificates />} />
            <Route path="completion-approval" element={<CompletionApproval />} />
            <Route path="trial-evaluation" element={<TrialEvaluation />} />
            <Route path="offer-letters" element={<OfferLetters />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
