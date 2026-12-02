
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
  FileEdit,
  X,
  Send,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [correctionRequests, setCorrectionRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [correctionLoading, setCorrectionLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [correctionMessage, setCorrectionMessage] = useState("");

  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [correctionType, setCorrectionType] = useState(
    "Missing Clock-In"
  );
  const [requestedClockIn, setRequestedClockIn] = useState("");
  const [requestedClockOut, setRequestedClockOut] = useState("");
  const [reason, setReason] = useState("");

  const token = localStorage.getItem("vimp_token");

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // Fetch attendance records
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

  // Fetch intern correction requests
  const fetchCorrectionRequests = async () => {
    try {
      const response = await fetch(
        `${API_URL}/attendance-corrections/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load correction requests"
        );
      }

      setCorrectionRequests(
        Array.isArray(data)
          ? data
          : data.corrections || data.requests || []
      );
    } catch (error) {
      console.error("Correction requests:", error.message);
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchCorrectionRequests();
  }, []);

  // Clock In / Clock Out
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

  // Convert a timestamp to HH:mm in Indian time
  const formatInputTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Convert Indian local date/time into ISO UTC
  const indiaTimeToISO = (dateKey, time) => {
    if (!dateKey || !time) return null;

    const [year, month, day] = dateKey.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    // IST = UTC + 5 hours 30 minutes
    const utcDate = new Date(
      Date.UTC(year, month - 1, day, hours - 5, minutes - 30)
    );

    return utcDate.toISOString();
  };

  const formatDuration = (minutes = 0) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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

  // Open correction form
  const openCorrectionForm = (record) => {
    setSelectedRecord(record);

    setCorrectionType("Missing Clock-In");

    setRequestedClockIn(formatInputTime(record.clockInAt));
    setRequestedClockOut(formatInputTime(record.clockOutAt));

    setReason("");
    setCorrectionMessage("");
    setShowCorrectionForm(true);
  };

  // Submit attendance correction
  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();

    if (!selectedRecord) return;

    if (!reason.trim()) {
      setCorrectionMessage("Please enter a reason for correction.");
      return;
    }

    if (!requestedClockIn || !requestedClockOut) {
      setCorrectionMessage("Please provide both clock-in and clock-out times.");
      return;
    }

    const newClockIn = indiaTimeToISO(
      selectedRecord.dateKey,
      requestedClockIn
    );

    const newClockOut = indiaTimeToISO(
      selectedRecord.dateKey,
      requestedClockOut
    );

    if (new Date(newClockOut) <= new Date(newClockIn)) {
      setCorrectionMessage("Clock-out must be after clock-in.");
      return;
    }

    setCorrectionLoading(true);
    setCorrectionMessage("");

    try {
      const response = await fetch(
        `${API_URL}/attendance-corrections`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            attendanceId: selectedRecord._id,
            correctionType,
            attendanceDate: selectedRecord.dateKey,
            originalClockIn: selectedRecord.clockInAt || null,
            originalClockOut: selectedRecord.clockOutAt || null,
            requestedClockIn: newClockIn,
            requestedClockOut: newClockOut,
            reason: reason.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit correction request"
        );
      }

      setCorrectionMessage(
        data.message || "Correction request submitted successfully!"
      );

      await fetchCorrectionRequests();

      setTimeout(() => {
        setShowCorrectionForm(false);
      }, 1200);
    } catch (error) {
      setCorrectionMessage(error.message);
    } finally {
      setCorrectionLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "Approved") {
      return "bg-emerald-100 text-emerald-700";
    }

    if (status === "Rejected") {
      return "bg-rose-100 text-rose-700";
    }

    return "bg-amber-100 text-amber-700";
  };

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
          onClick={() => {
            fetchAttendance();
            fetchCorrectionRequests();
          }}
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

      {/* Daily Attendance */}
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
                <p className="text-sm text-slate-500">
                  Start your workday
                </p>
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
                <p className="text-sm text-slate-500">
                  End your workday
                </p>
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
            <table className="w-full min-w-[800px] text-left">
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
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {attendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {new Date(
                        record.dateKey + "T00:00:00"
                      ).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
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

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openCorrectionForm(record)}
                        className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                      >
                        <FileEdit size={14} />
                        Request Correction
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Correction Request Form */}
      {showCorrectionForm && (
        <div className="rounded-2xl border border-violet-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Attendance Correction Request
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Request a change for {formatDate(selectedRecord?.dateKey)}.
              </p>
            </div>

            <button
              onClick={() => setShowCorrectionForm(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleCorrectionSubmit} className="mt-6 space-y-5">
            {/* Correction Type */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Correction Type
              </label>

              <select
                value={correctionType}
                onChange={(e) => setCorrectionType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              >
                <option value="Missing Clock-In">Missing Clock-In</option>
                <option value="Missing Clock-Out">Missing Clock-Out</option>
                <option value="Incorrect Time">Incorrect Time</option>
              </select>
            </div>

            {/* Requested Clock In */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Requested Clock-In Time
              </label>

              <input
                type="time"
                value={requestedClockIn}
                onChange={(e) => setRequestedClockIn(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            {/* Requested Clock Out */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Requested Clock-Out Time
              </label>

              <input
                type="time"
                value={requestedClockOut}
                onChange={(e) => setRequestedClockOut(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            {/* Reason */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Reason for Correction
              </label>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                required
                placeholder="Explain why your attendance needs to be corrected..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            {/* Form Message */}
            {correctionMessage && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                {correctionMessage}
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCorrectionForm(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={correctionLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:bg-slate-300"
              >
                <Send size={16} />
                {correctionLoading
                  ? "Submitting..."
                  : "Submit Request"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* My Correction Requests */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-800">
            My Correction Requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track the status of your attendance correction requests.
          </p>
        </div>

        {correctionRequests.length === 0 ? (
          <div className="p-8 text-center">
            <FileEdit className="mx-auto mb-3 text-slate-400" size={30} />
            <p className="font-medium text-slate-600">
              No correction requests yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Your submitted requests will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {correctionRequests.map((request) => (
              <div key={request._id} className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {request.correctionType}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(request.attendanceDate)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      request.status
                    )}`}
                  >
                    {request.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Requested Clock-In
                    </p>
                    <p className="mt-1 font-semibold text-slate-700">
                      {formatTime(request.requestedClockIn)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Requested Clock-Out
                    </p>
                    <p className="mt-1 font-semibold text-slate-700">
                      {formatTime(request.requestedClockOut)}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500">
                    Reason
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {request.reason}
                  </p>
                </div>

                {request.adminComment && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-600">
                      Admin Comment
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {request.adminComment}
                    </p>
                  </div>
                )}

                <p className="mt-3 text-xs text-slate-400">
                  Submitted: {formatDate(request.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
