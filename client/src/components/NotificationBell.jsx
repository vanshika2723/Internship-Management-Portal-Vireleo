
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  X,
  LoaderCircle,
  Megaphone,
  ClipboardList,
  CalendarDays,
  FileText,
  Award,
  MessageSquare,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function NotificationBell() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const token = localStorage.getItem("vimp_token");
  const user = JSON.parse(localStorage.getItem("vimp_user") || "{}");
  const isAdmin = user.role === "Admin";

  const notificationUrl = isAdmin
    ? `${API_URL}/notifications/admin`
    : `${API_URL}/notifications`;

  const fetchNotifications = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${notificationUrl}/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load notifications");
      }

      setNotifications(
        Array.isArray(data)
          ? data
          : data.notifications || []
      );
    } catch (error) {
      console.error("Notification error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${notificationUrl}/${id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark notification as read");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (error) {
      console.error(error);
    }
  };

  const markAllAsRead = async () => {
    setUpdating(true);

    try {
      const response = await fetch(
        `${notificationUrl}/mark-all-read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark all as read");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
    } catch (error) {
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "Announcement":
        return <Megaphone size={18} />;

      case "Task":
      case "Task Assignment":
        return <ClipboardList size={18} />;

      case "Attendance":
        return <CalendarDays size={18} />;

      case "Daily Report":
      case "Weekly Progress":
      case "Weekly Deadline":
        return <FileText size={18} />;

      case "Certificate":
      case "Offer Letter":
      case "Trial":
        return <Award size={18} />;

      case "Performance Feedback":
        return <MessageSquare size={18} />;

      default:
        return <Bell size={18} />;
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    setOpen(false);

    if (notification.link) {
      navigate(notification.link);
    }
  };

  if (!token) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 p-4">
            <div>
              <h3 className="font-bold text-slate-900">
                Notifications
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={updating}
                  title="Mark all as read"
                  className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                >
                  {updating ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <CheckCheck size={17} />
                  )}
                </button>
              )}

              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close notifications"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {loading ? (
              <div className="flex justify-center p-8">
                <LoaderCircle className="animate-spin text-blue-600" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell className="mx-auto text-slate-300" size={30} />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  You're all caught up!
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  onClick={() =>
                    handleNotificationClick(notification)
                  }
                  className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                    !notification.isRead ? "bg-blue-50/50" : ""
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    {getIcon(notification.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {notification.title}
                      </p>

                      {!notification.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </div>

                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      {notification.createdAt
                        ? new Date(
                            notification.createdAt
                          ).toLocaleString()
                        : ""}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 p-3 text-center">
            <button
              onClick={() => {
                setOpen(false);
                navigate("/notifications");
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
