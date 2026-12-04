
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import axios from "axios";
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
  Megaphone,
  LogOut,
  GraduationCap,
  ChevronDown,
  ClipboardCheck,
  Award,
  CheckCircle,
  FileText,
  BookOpen,
  Settings as SettingsIcon,
  UsersRound,
  BriefcaseBusiness,
  FolderOpen,
  ShieldCheck,
} from "lucide-react";

import NotificationBell from "../NotificationBell";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const defaultBranding = {
  portalName: "VIRELEO Internship Management Portal",
  logoUrl: "",
  primaryColor: "#7C3AED",
  supportEmail: "",
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [branding, setBranding] = useState(defaultBranding);
  const [openGroups, setOpenGroups] = useState({});

  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("vimp_user") || "{}");

  const primaryColor = branding.primaryColor || "#7C3AED";

  // Organized navigation
  const menuGroups = [
    {
      label: "User Management",
      icon: UsersRound,
      items: [
        {
          label: "Intern Management",
          path: "/admin/interns",
          icon: Users,
        },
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
      ],
    },
    {
      label: "Internship Management",
      icon: BriefcaseBusiness,
      items: [
        {
          label: "Trial Evaluation",
          path: "/admin/trial-evaluation",
          icon: ClipboardCheck,
        },
        {
          label: "Weekly Tasks",
          path: "/admin/weekly-tasks",
          icon: ClipboardList,
        },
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
      ],
    },
    {
      label: "Attendance & Leave",
      icon: CalendarCheck,
      items: [
        {
          label: "Attendance",
          path: "/admin/attendance",
          icon: CalendarCheck,
        },
        {
          label: "Attendance Corrections",
          path: "/admin/attendance-corrections",
          icon: ClipboardCheck,
        },
        {
          label: "Leave Management",
          path: "/admin/leaves",
          icon: CalendarDays,
        },
      ],
    },
    {
      label: "Documents & Resources",
      icon: FolderOpen,
      items: [
        {
          label: "Certificates",
          path: "/admin/certificates",
          icon: Award,
        },
        {
          label: "Offer Letters",
          path: "/admin/offer-letters",
          icon: FileText,
        },
        {
          label: "Announcements",
          path: "/admin/announcements",
          icon: Megaphone,
        },
        {
          label: "Learning Resources",
          path: "/admin/learning-resources",
          icon: BookOpen,
        },
      ],
    },
    {
      label: "System Management",
      icon: ShieldCheck,
      items: [
        {
          label: "Audit Logs",
          path: "/admin/audit-logs",
          icon: ClipboardList,
        },
        {
          label: "Settings",
          path: "/admin/settings",
          icon: SettingsIcon,
        },
      ],
    },
  ];

  // Automatically expand the group containing the active page
  const activeGroup = menuGroups.find((group) =>
    group.items.some(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
    )
  );

  useEffect(() => {
    if (activeGroup) {
      setOpenGroups((prev) => ({
        ...prev,
        [activeGroup.label]: true,
      }));
    }
  }, [location.pathname]);

  // Fetch portal branding
  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const token = localStorage.getItem("vimp_token");

        const { data } = await axios.get(`${API_URL}/settings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (data.settings?.branding) {
          setBranding({
            ...defaultBranding,
            ...data.settings.branding,
          });
        }
      } catch (error) {
        console.error("Failed to load portal branding:", error);
      }
    };

    fetchBranding();
  }, []);

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(`${path}/`);

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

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
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        {/* Branding */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {branding.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt="Portal Logo"
                className="w-10 h-10 rounded-xl object-contain border border-slate-100"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <GraduationCap size={23} />
              </div>
            )}

            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-900 truncate">
                {branding.portalName || "VIRELEO"}
              </h1>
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
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 px-3">
            Admin Workspace
          </p>

          {/* Dashboard */}
          <Link
            to="/admin/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold mb-3 transition ${
              isActive("/admin/dashboard")
                ? "text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
            style={
              isActive("/admin/dashboard")
                ? { backgroundColor: primaryColor }
                : {}
            }
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          {/* Categories */}
          <nav className="space-y-2">
            {menuGroups.map((group) => {
              const GroupIcon = group.icon;
              const isOpen = !!openGroups[group.label];

              const groupActive = group.items.some((item) =>
                isActive(item.path)
              );

              return (
                <div
                  key={group.label}
                  className="rounded-xl overflow-hidden"
                >
                  {/* Category Button */}
                  <button
                    onClick={() => toggleGroup(group.label)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${
                      groupActive
                        ? "text-slate-900"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                    style={
                      groupActive
                        ? { backgroundColor: `${primaryColor}10` }
                        : {}
                    }
                  >
                    <span className="flex items-center gap-3">
                      <GroupIcon
                        size={19}
                        style={{
                          color: groupActive ? primaryColor : undefined,
                        }}
                      />
                      {group.label}
                    </span>

                    <ChevronDown
                      size={17}
                      className={`transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Category Pages */}
                  {isOpen && (
                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);

                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                              active
                                ? "font-semibold"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                            style={
                              active
                                ? {
                                    backgroundColor: `${primaryColor}15`,
                                    color: primaryColor,
                                  }
                                : {}
                            }
                          >
                            <Icon size={17} />
                            <span className="flex-1">{item.label}</span>

                            {active && (
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  backgroundColor: primaryColor,
                                }}
                              />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom */}
        <div className="shrink-0 p-4 border-t border-slate-100 bg-white">
          <div
            className="rounded-2xl p-4 mb-3"
            style={{ backgroundColor: `${primaryColor}12` }}
          >
            <p
              className="text-sm font-semibold"
              style={{ color: primaryColor }}
            >
              Admin Workspace
            </p>

            <p className="text-xs text-slate-600 mt-1">
              Manage interns, tasks and submissions.
            </p>

            {branding.supportEmail && (
              <a
                href={`mailto:${branding.supportEmail}`}
                className="block mt-2 text-xs break-all underline"
                style={{ color: primaryColor }}
              >
                {branding.supportEmail}
              </a>
            )}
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
              <p className="text-sm text-slate-500">
                {branding.portalName || "Admin Workspace"}
              </p>
              <h2 className="font-semibold text-slate-800">
                Management Panel
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell />

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm"
                style={{
                  backgroundColor: `${primaryColor}20`,
                  color: primaryColor,
                }}
              >
                {(user.fullName || "A").charAt(0).toUpperCase()}
              </div>

              <div className="hidden sm:block max-w-40">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {user.fullName || "Admin"}
                </p>
                <p className="text-xs text-slate-500">
                  Administrator
                </p>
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
