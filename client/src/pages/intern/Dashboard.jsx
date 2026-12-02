
import { useEffect, useState } from "react";
import {
  GraduationCap,
  ClipboardList,
  CalendarCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  CircleUserRound,
  CalendarDays,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Dashboard() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("vimp_user") || "{}")
  );

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("vimp_token");

        if (!token) return;

        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch profile");
        }

        const updatedUser = data.user || data;
        setUser(updatedUser);
        localStorage.setItem("vimp_user", JSON.stringify(updatedUser));
      } catch (error) {
        console.error("Dashboard Profile Error:", error);
      }
    };

    fetchProfile();
  }, []);

  const completedWeeks = Number(user.completedWeeks || 0);

  const stats = [
    {
      title: "Attendance",
      value: "0 Days",
      subtitle: "Attendance recorded",
      icon: CalendarCheck,
      color: "blue",
    },
    {
      title: "Daily Reports",
      value: "0",
      subtitle: "Reports submitted",
      icon: ClipboardList,
      color: "violet",
    },
    {
      title: "Completed Weeks",
      value: completedWeeks,
      subtitle: "Admin approved weeks",
      icon: CalendarDays,
      color: "emerald",
    },
    {
      title: "Internship Progress",
      value: `${completedWeeks} Weeks`,
      subtitle: "Successfully counted weeks",
      icon: Clock,
      color: "amber",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">
              INTERN WORKSPACE
            </p>

            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome back, {user.fullName?.split(" ")[0] || "Intern"}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's an overview of your internship journey.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CircleUserRound size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                {user.fullName || "Intern"}
              </p>
              <p className="text-xs text-slate-500">
                {user.role || "Intern"}
              </p>
            </div>
          </div>
        </div>

        {/* Internship Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-[#14213d] p-6 sm:p-8 text-white">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-blue-300">
                <GraduationCap size={20} />
                <span className="text-sm font-medium">
                  Internship Program
                </span>
              </div>

              <h2 className="mt-4 text-2xl sm:text-3xl font-bold">
                Learn. Build. Grow.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                Stay consistent with your daily tasks, submit reports on time,
                and make every day count toward your professional growth.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <GraduationCap size={42} className="text-blue-300" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-3 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorStyles[stat.color]}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Daily Checklist */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Daily Checklist
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your essential daily activities
                </p>
              </div>

              <ClipboardList className="text-blue-500" size={22} />
            </div>

            <div className="mt-6 space-y-3">
              {[
                "Mark your attendance",
                "Check assigned tasks",
                "Complete daily work",
                "Submit daily report",
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-semibold text-slate-500 border border-slate-200">
                    {index + 1}
                  </div>

                  <p className="text-sm font-medium text-slate-700">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Internship Tips
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Stay on track during your internship.
            </p>

            <div className="mt-5 space-y-4">
              {[
                "Maintain regular attendance.",
                "Submit daily reports on time.",
                "Complete all weekly tasks.",
                "Keep your GitHub work updated.",
              ].map((tip, index) => (
                <div key={index} className="flex gap-3">
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />
                  <p className="text-sm leading-5 text-slate-600">
                    {tip}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-700">
                Stay consistent!
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-600">
                Small daily efforts lead to big results.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Notice */}
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-white p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Clock size={20} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              Keep your internship progress updated
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Attendance, tasks, reports, and weekly approvals will be tracked
              throughout your internship.
            </p>
          </div>

          <ArrowRight size={18} className="ml-auto mt-1 text-slate-400" />
        </div>
      </div>
    </div>
  );
}
