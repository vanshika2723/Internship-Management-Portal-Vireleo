
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Dashboard() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("vimp_token");

  const cards = [
    {
      title: "Manage Interns",
      description: "View and manage registered interns.",
      icon: Users,
      link: "#",
      color: "blue",
    },
    {
      title: "Weekly Tasks",
      description: "Create and assign weekly tasks to interns.",
      icon: ClipboardList,
      link: "/admin/weekly-tasks",
      color: "violet",
    },
    {
      title: "Pending Approvals",
      description: "Review intern registrations.",
      icon: Clock,
      link: "#",
      color: "amber",
    },
  ];

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API}/notifications/admin/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Admin notifications error:", err);
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      setActionLoading(id);

      await axios.patch(
        `${API}/notifications/admin/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (err) {
      console.error("Mark notification read error:", err);
      alert(err.response?.data?.message || "Could not update notification.");
    } finally {
      setActionLoading("");
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionLoading("all");

      await axios.patch(
        `${API}/notifications/admin/mark-all-read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );
    } catch (err) {
      console.error("Mark all notifications read error:", err);
      alert(err.response?.data?.message || "Could not update notifications.");
    } finally {
      setActionLoading("");
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
            <GraduationCap size={18} />
            VIRELEO INTERNSHIP PORTAL
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage interns, tasks and internship activities from one place.
          </p>
        </div>

        {/* Overview */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, index) => {
            const Icon = card.icon;

            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Icon size={24} />
                </div>

                <h2 className="text-lg font-semibold text-slate-800">
                  {card.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {card.description}
                </p>

                <Link
                  to={card.link}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
                >
                  Open Module <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Admin Notifications */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Bell size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Admin Notifications
                </h2>
                <p className="text-sm text-slate-500">
                  {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                </p>
              </div>

              {unreadCount > 0 && (
                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700">
                  {unreadCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchNotifications}
                disabled={loading}
                className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-violet-600 disabled:opacity-50"
              >
                <RefreshCw size={15} />
                Refresh
              </button>

              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={actionLoading === "all"}
                  className="flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:text-violet-700 disabled:opacity-50"
                >
                  <CheckCheck size={16} />
                  Mark All Read
                </button>
              )}
            </div>
          </div>

          <div className="p-5">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
                <Loader2 size={20} className="animate-spin" />
                Loading notifications...
              </div>
            ) : error ? (
              <div className="py-8 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <button
                  onClick={fetchNotifications}
                  className="mt-3 text-sm font-semibold text-violet-600"
                >
                  Try Again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={30} className="mx-auto mb-3 text-slate-300" />
                <p className="font-medium text-slate-700">
                  No notifications yet
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  New intern task submissions will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification._id}
                    className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      notification.isRead
                        ? "border-slate-100 bg-white"
                        : "border-violet-100 bg-violet-50/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                        <Bell size={17} />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-800">
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="h-2 w-2 rounded-full bg-violet-600" />
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-5 text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>

                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification._id)}
                        disabled={actionLoading === notification._id}
                        className="flex shrink-0 items-center gap-1.5 self-start text-xs font-semibold text-violet-600 hover:text-violet-800 disabled:opacity-50 sm:self-center"
                      >
                        {actionLoading === notification._id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                        Mark as Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Welcome section */}
        <div className="rounded-2xl bg-violet-600 p-7 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={26} />
            <h2 className="text-xl font-semibold">Admin Workspace</h2>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-violet-100">
            Welcome to the administration workspace. Use the modules above to
            manage internship tasks and intern activities.
          </p>
        </div>
      </div>
    </div>
  );
}
