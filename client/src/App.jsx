import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Profile from "./pages/intern/Profile";
import InternDashboard from "./pages/intern/Dashboard";
import InternLayout from "./components/layout/InternLayout";
import AdminLayout from "./components/layout/AdminLayout";
import LeaveManagement from "./pages/admin/LeaveManagement";
import Attendance from "./pages/intern/Attendance";
import DailyReport from "./pages/intern/DailyReport";
import Tasks from "./pages/intern/Tasks";
import LeaveApplication from "./pages/intern/LeaveApplication";
import InternManagement from "./pages/admin/InternManagement";
import WeeklyTasks from "./pages/admin/WeeklyTasks";
import AdminDashboard from "./pages/admin/Dashboard";
import DailyTaskReviews from "./pages/admin/DailyTaskReviews";
import AttendanceManagement from "./pages/admin/AttendanceManagement";

function NotFound() {
  return <div>404 - Page Not Found</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        {/* Intern Workspace */}
        <Route path="/intern" element={<InternLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<InternDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="daily-report" element={<DailyReport />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="leave" element={<LeaveApplication />} />
        </Route>

        {/* Admin Workspace */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="weekly-tasks" element={<WeeklyTasks />} />
          <Route path="daily-task-reviews" element={<DailyTaskReviews />} />
          <Route path="interns" element={<InternManagement />} />
          <Route path="attendance" element={<AttendanceManagement />} />
          <Route path="leaves" element={<LeaveManagement />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}