import { useEffect, useState } from "react";
import {
  Clock,
  LogIn,
  LogOut,
  CalendarDays,
  Timer,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("vimp_token");

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const fetchAttendance = async () => {
    try {
      const response = await fetch(`${API_URL}/attendance/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load attendance");
      }

      setAttendance(data);

      const record = data.find((item) => item.dateKey === today);
      setTodayRecord(record || null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleAttendance = async (type) => {
    setActionLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/attendance/${type}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Attendance action failed");
      }

      setMessage(data.message);
      await fetchAttendance();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDuration = (minutes = 0) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  const completedDays = attendance.filter(
    (item) => item.clockInAt && item.clockOutAt
  ).length;

  const totalMinutes = attendance.reduce(
    (total, item) => total + (item.durationMinutes || 0),
    0
  );

  const hasClockedIn = !!todayRecord?.clockInAt;
  const hasClockedOut = !!todayRecord?.clockOutAt;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your daily working hours and attendance.
          </p>
        </div>

        <button
          onClick={fetchAttendance}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Today's Date */}
      <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <div className="rounded-xl bg-white p-3 text-blue-600">
          <CalendarDays size={22} />
        </div>

        <div>
          <p className="text-sm font-medium text-blue-700">
            Today's Date
          </p>
          <p className="text-lg font-bold text-slate-800">
            {new Date().toLocaleDateString("en-IN", {
              timeZone: "Asia/Kolkata",
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Completed Days</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {completedDays}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Timer size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Working Hours</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {formatDuration(totalMinutes)}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Today's Status</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {hasClockedOut
                  ? "Completed"
                  : hasClockedIn
                  ? "Working"
                  : "Not Started"}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Clock In / Clock Out */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-800">
          Daily Attendance
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Record your starting and ending time for today.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Clock In */}
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <LogIn size={22} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">Clock In</p>
                <p className="text-sm text-slate-500">Start your workday</p>
              </div>
            </div>

            <p className="my-5 text-3xl font-bold text-slate-800">
              {formatTime(todayRecord?.clockInAt)}
            </p>

            <button
              disabled={hasClockedIn || actionLoading || loading}
              onClick={() => handleAttendance("clock-in")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <LogIn size={18} />
              {hasClockedIn ? "Clocked In" : "Clock In"}
            </button>
          </div>

          {/* Clock Out */}
          <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-rose-100 p-3 text-rose-700">
                <LogOut size={22} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">Clock Out</p>
                <p className="text-sm text-slate-500">End your workday</p>
              </div>
            </div>

            <p className="my-5 text-3xl font-bold text-slate-800">
              {formatTime(todayRecord?.clockOutAt)}
            </p>

            <button
              disabled={!hasClockedIn || hasClockedOut || actionLoading || loading}
              onClick={() => handleAttendance("clock-out")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <LogOut size={18} />
              {hasClockedOut ? "Clocked Out" : "Clock Out"}
            </button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {message}
          </div>
        )}
      </div>

      {/* Attendance History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-800">
            Attendance History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your previously recorded attendance.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading attendance...
          </div>
        ) : attendance.length === 0 ? (
          <div className="p-10 text-center">
            <Clock className="mx-auto mb-3 text-slate-400" size={32} />
            <p className="font-medium text-slate-600">
              No attendance records yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Clock in to create your first attendance record.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Clock In
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Clock Out
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Duration
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {attendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {new Date(record.dateKey + "T00:00:00").toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatTime(record.clockInAt)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatTime(record.clockOutAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {formatDuration(record.durationMinutes)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          record.status === "Present"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}