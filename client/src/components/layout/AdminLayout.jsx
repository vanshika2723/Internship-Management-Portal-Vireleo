import { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  FileCheck,
  Users,
  CalendarCheck,
  Menu,
  X,
  Star,
  CalendarDays,
  LogOut,
  GraduationCap,
  ChevronRight,
  Bell,
  ClipboardCheck,
  Award,
  CheckCircle,
  FileText,
} from "lucide-react";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("vimp_user") || "{}");

  const menuItems = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Intern Management", path: "/admin/interns", icon: Users },
    {
      label: "Department Management",
      path: "/admin/departments",
      icon: GraduationCap,
    },
    {
      label: "Batch Management",
      path: "/admin/batches",
      icon: CalendarDays,
    },
    {
      label: "Assign Supervisor",
      path: "/admin/assign-supervisor",
      icon: Users,
    },
    {
      label: "Trial Evaluation",
      path: "/admin/trial-evaluation",
      icon: ClipboardCheck,
    },
    { label: "Weekly Tasks", path: "/admin/weekly-tasks", icon: ClipboardList },
    {
      label: "Weekly Progress Reviews",
      path: "/admin/weekly-progress-reviews",
      icon: ClipboardCheck,
    },
    {
      label: "Daily Task Reviews",
      path: "/admin/daily-task-reviews",
      icon: FileCheck,
    },
    {
      label: "Daily Report Reviews",
      path: "/admin/daily-report-reviews",
      icon: FileText,
    },
    { label: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
    {
      label: "Holiday Management",
      path: "/admin/holidays",
      icon: CalendarDays,
    },
    {
      label: "Attendance Corrections",
      path: "/admin/attendance-corrections",
      icon: ClipboardCheck,
    },
    { label: "Leave Management", path: "/admin/leaves", icon: CalendarDays },
    {
      label: "Performance Reviews",
      path: "/admin/performance-reviews",
      icon: Star,
    },
    {
      label: "Completion Approval",
      path: "/admin/completion-approval",
      icon: CheckCircle,
    },
    { label: "Certificates", path: "/admin/certificates", icon: Award },
    {
      label: "Offer Letters",
      path: "/admin/offer-letters",
      icon: FileText,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("vimp_token");
    localStorage.removeItem("vimp_user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <GraduationCap size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">VIRELEO</h1>
              <p className="text-xs text-slate-500">Admin Portal</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-5 py-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 px-3">
            Admin Workspace
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const active =
                location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition
                  ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>

                  {active && <ChevronRight size={16} className="ml-auto" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-slate-100">
          <div className="bg-indigo-50 rounded-2xl p-4 mb-4">
            <p className="text-sm font-semibold text-indigo-900">
              Admin Workspace
            </p>
            <p className="text-xs text-indigo-600 mt-1">
              Manage interns, tasks and submissions.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-3 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="lg:ml-72 min-h-screen">
        {/* Topbar */}
        <header className="h-20 bg-white border-b border-slate-200 px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-sm text-slate-500">Admin Workspace</p>
              <h2 className="font-semibold text-slate-800">Management Panel</h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-xl">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500" />
            </button>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold text-sm">
                {(user.fullName || "A").charAt(0).toUpperCase()}
              </div>

              <div className="hidden sm:block max-w-40">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {user.fullName || "Admin"}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
