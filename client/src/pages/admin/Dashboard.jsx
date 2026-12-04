
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  GraduationCap,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  RefreshCw,
  CalendarCheck,
  FileText,
  Award,
  BriefcaseBusiness,
  AlertCircle,
  TrendingUp,
  UserCheck,
  UserX,
  ShieldCheck,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const getIndiaDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colors = {
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    cyan: "bg-cyan-50 text-cyan-600",
    orange: "bg-orange-50 text-orange-600",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium leading-5 text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {value ?? "—"}
          </h3>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            colors[color] || colors.violet
          }`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const token = localStorage.getItem("vimp_token");

  const [stats, setStats] = useState({
    totalInterns: "—",
    activeInterns: "—",
    trialInterns: "—",
    completedInterns: "—",
    extendedInterns: "—",
    inactiveInterns: "—",
    pendingApprovals: "—",
    trialDecisionsPending: "—",

    todayAttendance: "—",
    presentToday: "—",
    lateToday: "—",
    absentToday: "—",
    incompleteToday: "—",

    pendingDaily: "—",
    pendingWeekly: "—",
    incompleteWeekly: "—",
    overdueWeekly: "—",

    issuedOffers: "—",
    pendingOffers: "—",
    revokedOffers: "—",

    issuedCertificates: "—",
    pendingCertificates: "—",
    revokedCertificates: "—",
  });

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchDashboard = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const endpoints = [
      { key: "attendance", url: `${API}/attendance/all` },
      { key: "daily", url: `${API}/daily-reports/all` },
      { key: "weekly", url: `${API}/weekly-progress/all` },
      { key: "offers", url: `${API}/offer-letters/` },
      { key: "certificates", url: `${API}/certificates/all` },
      { key: "notifications", url: `${API}/notifications/admin/my` },
      { key: "interns", url: `${API}/admin/interns` },
      { key: "pendingInterns", url: `${API}/admin/pending-interns` },
      { key: "trials", url: `${API}/admin/trial-reviews` },
    ];

    try {
      const results = await Promise.allSettled(
        endpoints.map((item) => axios.get(item.url, { headers }))
      );

      const data = {};

      results.forEach((result, index) => {
        const key = endpoints[index].key;

        if (result.status === "fulfilled") {
          data[key] = result.value.data;
        } else {
          data[key] = null;

          console.error(
            `Dashboard ${key} error:`,
            result.reason?.response?.data || result.reason
          );
        }
      });

      // 1. INTERN OVERVIEW
      const interns = getArray(data.interns, ["interns"]);
      const pendingInterns = getArray(data.pendingInterns, ["interns"]);
      const trials = getArray(data.trials, ["trials"]);

      const totalInterns = interns.length + pendingInterns.length;

      const activeInterns = interns.filter(
        (intern) => intern.accountStatus === "Active"
      ).length;

      const trialInterns = interns.filter(
        (intern) => intern.trialStatus === "In Progress"
      ).length;

      const completedInterns = interns.filter(
        (intern) => intern.internshipStatus === "Completed"
      ).length;

      const extendedInterns = interns.filter(
        (intern) => intern.internshipStatus === "Extended"
      ).length;

      const inactiveInterns = interns.filter(
        (intern) =>
          ["Deactivated", "Suspended"].includes(intern.accountStatus)
      ).length;

      const trialDecisionsPending = trials.filter(
        (trial) => trial.decision === "Pending"
      ).length;

      // 2. TODAY'S ATTENDANCE OVERVIEW
      const attendance = getArray(data.attendance, ["attendance"]);
      const today = getIndiaDate();

      const todaysAttendance = attendance.filter(
        (item) => item.dateKey === today
      );

      const presentToday = todaysAttendance.filter(
        (item) => item.status === "Present"
      ).length;

      const lateToday = todaysAttendance.filter(
        (item) => item.status === "Late"
      ).length;

      const absentToday = todaysAttendance.filter(
        (item) => item.status === "Absent"
      ).length;

      const incompleteToday = todaysAttendance.filter(
        (item) => item.status === "Incomplete"
      ).length;

      // 3. PENDING DAILY REPORTS
      const dailyReports = getArray(data.daily, ["reports"]);

      const pendingDaily = dailyReports.filter((item) =>
        ["Submitted", "Pending"].includes(item.status)
      ).length;

      // 4. WEEKLY REVIEWS AND SUBMISSIONS
      const weeklyProgress = getArray(data.weekly, [
        "progress",
        "weeklyProgress",
        "records",
      ]);

      const pendingWeekly = weeklyProgress.filter(
        (item) => item.status === "Pending Review"
      ).length;

      const incompleteWeekly = weeklyProgress.filter(
        (item) => item.status === "Incomplete"
      ).length;

      const overdueWeekly = weeklyProgress.filter(
        (item) => item.status === "Overdue"
      ).length;

      // 5. OFFER LETTER OVERVIEW
      const offers = getArray(data.offers, [
        "offerLetters",
        "offers",
      ]);

      const issuedOffers = offers.filter(
        (item) => item.status === "Issued"
      ).length;

      const pendingOffers = offers.filter(
        (item) => item.status === "Pending"
      ).length;

      const revokedOffers = offers.filter(
        (item) => item.status === "Revoked"
      ).length;

      // 6. CERTIFICATE OVERVIEW
      const certificates = getArray(data.certificates, [
        "certificates",
      ]);

      const issuedCertificates = certificates.filter(
        (item) => item.status === "Issued"
      ).length;

      const pendingCertificates = certificates.filter(
        (item) => item.status === "Pending"
      ).length;

      const revokedCertificates = certificates.filter(
        (item) => item.status === "Revoked"
      ).length;

      // 7. ALERTS AND REMINDERS
      const notificationList = getArray(data.notifications, [
        "notifications",
      ]);

      setNotifications(notificationList);

      setStats({
        totalInterns,
        activeInterns,
        trialInterns,
        completedInterns,
        extendedInterns,
        inactiveInterns,
        pendingApprovals: pendingInterns.length,
        trialDecisionsPending,

        todayAttendance: todaysAttendance.length,
        presentToday,
        lateToday,
        absentToday,
        incompleteToday,

        pendingDaily,
        pendingWeekly,
        incompleteWeekly,
        overdueWeekly,

        issuedOffers,
        pendingOffers,
        revokedOffers,

        issuedCertificates,
        pendingCertificates,
        revokedCertificates,
      });
    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // MARK ONE NOTIFICATION AS READ
  const markAsRead = async (id) => {
    try {
      setActionLoading(id);

      await axios.patch(
        `${API}/notifications/admin/${id}/read`,
        {},
        { headers }
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Could not update notification."
      );
    } finally {
      setActionLoading("");
    }
  };

  // MARK ALL NOTIFICATIONS AS READ
  const markAllAsRead = async () => {
    try {
      setActionLoading("all");

      await axios.patch(
        `${API}/notifications/admin/mark-all-read`,
        {},
        { headers }
      );

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Could not update notifications."
      );
    } finally {
      setActionLoading("");
    }
  };

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // DASHBOARD SECTIONS
  const sections = [
    {
      title: "Intern Overview",
      items: [
        {
          title: "Total Interns",
          value: stats.totalInterns,
          icon: Users,
          color: "violet",
        },
        {
          title: "Active Interns",
          value: stats.activeInterns,
          icon: UserCheck,
          color: "emerald",
        },
        {
          title: "Interns on Trial",
          value: stats.trialInterns,
          icon: Clock,
          color: "amber",
        },
        {
          title: "Completed Interns",
          value: stats.completedInterns,
          icon: GraduationCap,
          color: "blue",
        },
        {
          title: "Extended Interns",
          value: stats.extendedInterns,
          icon: CalendarCheck,
          color: "cyan",
        },
        {
          title: "Inactive Interns",
          value: stats.inactiveInterns,
          icon: UserX,
          color: "rose",
        },
        {
          title: "Pending Approvals",
          value: stats.pendingApprovals,
          icon: ShieldCheck,
          color: "orange",
        },
      ],
    },
    {
      title: "Today's Attendance Overview",
      items: [
        {
          title: "Total Attendance",
          value: stats.todayAttendance,
          icon: CalendarCheck,
          color: "violet",
        },
        {
          title: "Present",
          value: stats.presentToday,
          icon: CheckCircle2,
          color: "emerald",
        },
        {
          title: "Late",
          value: stats.lateToday,
          icon: Clock,
          color: "amber",
        },
        {
          title: "Absent",
          value: stats.absentToday,
          icon: UserX,
          color: "rose",
        },
        {
          title: "Incomplete",
          value: stats.incompleteToday,
          icon: AlertCircle,
          color: "orange",
        },
      ],
    },
    {
      title: "Pending Reports & Weekly Reviews",
      items: [
        {
          title: "Pending Daily Reports",
          value: stats.pendingDaily,
          icon: FileText,
          color: "blue",
        },
        {
          title: "Pending Weekly Reviews",
          value: stats.pendingWeekly,
          icon: ClipboardList,
          color: "violet",
        },
        {
          title: "Incomplete Weekly Submissions",
          value: stats.incompleteWeekly,
          icon: AlertCircle,
          color: "amber",
        },
        {
          title: "Overdue Submissions",
          value: stats.overdueWeekly,
          icon: Clock,
          color: "rose",
        },
      ],
    },
    {
      title: "Trial Decisions",
      items: [
        {
          title: "Trial Decisions Pending",
          value: stats.trialDecisionsPending,
          icon: ClipboardList,
          color: "amber",
        },
      ],
    },
    {
      title: "Offer Letter Overview",
      items: [
        {
          title: "Issued Offer Letters",
          value: stats.issuedOffers,
          icon: BriefcaseBusiness,
          color: "emerald",
        },
        {
          title: "Pending Offer Letters",
          value: stats.pendingOffers,
          icon: Clock,
          color: "amber",
        },
        {
          title: "Revoked Offer Letters",
          value: stats.revokedOffers,
          icon: FileText,
          color: "rose",
        },
      ],
    },
    {
      title: "Certificate Overview",
      items: [
        {
          title: "Issued Certificates",
          value: stats.issuedCertificates,
          icon: Award,
          color: "blue",
        },
        {
          title: "Pending Certificates",
          value: stats.pendingCertificates,
          icon: Clock,
          color: "amber",
        },
        {
          title: "Revoked Certificates",
          value: stats.revokedCertificates,
          icon: AlertCircle,
          color: "rose",
        },
      ],
    },
  ];

  const quickLinks = [
    {
      title: "Manage Interns",
      description: "View and manage registered interns.",
      icon: Users,
      link: "/admin/interns",
    },
    {
      title: "Weekly Tasks",
      description: "Create and assign weekly tasks.",
      icon: ClipboardList,
      link: "/admin/weekly-tasks",
    },
    {
      title: "Pending Approvals",
      description: "Review and approve intern registrations.",
      icon: UserCheck,
      link: "/admin/interns",
    },
  ];

  return (
    <div className="min-h-screen w-full min-w-0 bg-slate-50 px-2 py-4 sm:px-3 lg:px-4">
      <div className="w-full min-w-0">

        {/* HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-violet-600">
              <GraduationCap size={18} />
              VIRELEO INTERNSHIP PORTAL
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor interns, attendance, submissions and documents.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        {/* LOADING INDICATOR */}
        {loading && (
          <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={17} className="animate-spin" />
            Updating dashboard data...
          </div>
        )}

        {/* MAIN DASHBOARD WIDGETS */}
        <div className="space-y-7">
          {sections.map((section) => (
            <section key={section.title}>
              <div className="mb-3 flex items-center gap-2">
                <TrendingUp size={18} className="text-violet-600" />

                <h2 className="text-base font-bold text-slate-800">
                  {section.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {section.items.map((item) => (
                  <StatCard
                    key={item.title}
                    {...item}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* QUICK ACCESS */}
        <section className="mt-8">
          <h2 className="mb-3 text-base font-bold text-slate-800">
            Quick Access
          </h2>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {quickLinks.map((card) => {
              const Icon = card.icon;

              return (
                <Link
                  key={card.title}
                  to={card.link}
                  className="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-800">
                      {card.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {card.description}
                    </p>
                  </div>

                  <span className="text-violet-500 transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ALERTS AND REMINDERS */}
        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Bell size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Alerts & Reminders
                </h2>

                <p className="text-xs text-slate-500">
                  {unreadCount} unread notification
                  {unreadCount !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchDashboard}
                disabled={loading}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-violet-600 disabled:opacity-50"
              >
                <RefreshCw size={14} />
                Refresh
              </button>

              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={actionLoading === "all"}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-800 disabled:opacity-50"
                >
                  <CheckCheck size={15} />
                  Mark All Read
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                <Loader2 size={18} className="animate-spin" />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center">
                <Bell size={28} className="mx-auto mb-2 text-slate-300" />

                <p className="text-sm font-medium text-slate-700">
                  No notifications yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  New alerts and reminders will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 6).map((notification) => (
                  <div
                    key={notification._id}
                    className={`flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${
                      notification.isRead
                        ? "border-slate-100 bg-white"
                        : "border-violet-100 bg-violet-50/40"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                        <Bell size={17} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-800">
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="h-2 w-2 rounded-full bg-violet-600" />
                          )}
                        </div>

                        <p className="mt-1 break-words text-sm leading-5 text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>

                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification._id)}
                        disabled={actionLoading === notification._id}
                        className="inline-flex shrink-0 items-center gap-1 self-start text-xs font-semibold text-violet-600 hover:text-violet-800 disabled:opacity-50"
                      >
                        {actionLoading === notification._id ? (
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Check size={14} />
                        )}

                        Mark as Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <div className="mt-7 rounded-xl bg-violet-600 p-5 text-white sm:p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={24} />

            <h2 className="text-lg font-semibold">
              Admin Workspace
            </h2>
          </div>

          <p className="mt-2 text-sm leading-6 text-violet-100">
            Manage internship activities, monitor progress, review
            submissions and keep track of important alerts from one
            dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
