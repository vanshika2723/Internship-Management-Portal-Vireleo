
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
  Download,
  X,
  Send,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [correctionRequests, setCorrectionRequests] = useState([]);
  const [holidays, setHolidays] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [correctionLoading, setCorrectionLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [correctionMessage, setCorrectionMessage] = useState("");

  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [correctionType, setCorrectionType] = useState("Missing Clock-In");
  const [requestedClockIn, setRequestedClockIn] = useState("");
  const [requestedClockOut, setRequestedClockOut] = useState("");
  const [reason, setReason] = useState("");

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const token = localStorage.getItem("vimp_token");

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // Fetch Attendance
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

      const records = Array.isArray(data)
        ? data
        : data.attendance || data.records || [];

      setAttendance(records);

      const record = records.find((item) => item.dateKey === today);
      setTodayRecord(record || null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Correction Requests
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

  // Fetch Admin Managed Holidays
  const fetchHolidays = async () => {
    try {
      const response = await fetch(`${API_URL}/holidays`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load holidays");
      }

      setHolidays(data.holidays || []);
    } catch (error) {
      console.error("Holidays:", error.message);
    }
  };

  // Initial Data Loading
  useEffect(() => {
    fetchAttendance();
    fetchCorrectionRequests();
    fetchHolidays();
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

      setMessage(data.message || "Attendance updated successfully.");
      await fetchAttendance();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Export Attendance CSV
  const exportAttendanceCSV = () => {
    if (!attendance.length) {
      alert("No attendance records available to export.");
      return;
    }

    const headers = [
      "Date",
      "Clock In",
      "Clock Out",
      "Working Hours",
      "Duration (Minutes)",
      "Status",
    ];

    const rows = attendance.map((record) => [
      record.dateKey || "",
      record.clockInAt
        ? new Date(record.clockInAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })
        : "",
      record.clockOutAt
        ? new Date(record.clockOutAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })
        : "",
      formatDuration(record.durationMinutes || 0),
      record.durationMinutes || 0,
      record.status || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Vireleo_My_Attendance.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Format Time
  const formatTime = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Format Input Time
  const formatInputTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Convert Indian Time to ISO
  const indiaTimeToISO = (dateKey, time) => {
    if (!dateKey || !time) return null;

    const [year, month, day] = dateKey.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    const utcDate = new Date(
      Date.UTC(year, month - 1, day, hours - 5, minutes - 30)
    );

    return utcDate.toISOString();
  };

  // Format Duration
  const formatDuration = (minutes = 0) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Attendance Statistics
  const completedDays = attendance.filter(
    (item) => item.clockInAt && item.clockOutAt
  ).length;

  const totalMinutes = attendance.reduce(
    (total, item) => total + (item.durationMinutes || 0),
    0
  );

  const hasClockedIn = !!todayRecord?.clockInAt;
  const hasClockedOut = !!todayRecord?.clockOutAt;

  // Status Styles
  const getStatusStyle = (status) => {
    const styles = {
      Present: "bg-emerald-100 text-emerald-700",
      Late: "bg-orange-100 text-orange-700",
      Incomplete: "bg-blue-100 text-blue-700",
      Absent: "bg-rose-100 text-rose-700",
      Pending: "bg-amber-100 text-amber-700",
      Approved: "bg-emerald-100 text-emerald-700",
      Rejected: "bg-rose-100 text-rose-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  // Open Correction Form
  const openCorrectionForm = (record) => {
    setSelectedRecord(record);
    setCorrectionType("Missing Clock-In");

    setRequestedClockIn(formatInputTime(record.clockInAt));
    setRequestedClockOut(formatInputTime(record.clockOutAt));

    setReason("");
    setCorrectionMessage("");
    setShowCorrectionForm(true);
  };

  // Submit Correction Request
  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();

    if (!selectedRecord) return;

    if (!reason.trim()) {
      setCorrectionMessage("Please enter a reason for correction.");
      return;
    }

    const needsClockIn =
      correctionType === "Missing Clock-In" ||
      correctionType === "Incorrect Time";

    const needsClockOut =
      correctionType === "Missing Clock-Out" ||
      correctionType === "Incorrect Time";

    if (needsClockIn && !requestedClockIn) {
      setCorrectionMessage("Please provide the requested clock-in time.");
      return;
    }

    if (needsClockOut && !requestedClockOut) {
      setCorrectionMessage("Please provide the requested clock-out time.");
      return;
    }

    const finalClockIn = needsClockIn
      ? requestedClockIn
      : formatInputTime(selectedRecord.clockInAt);

    const finalClockOut = needsClockOut
      ? requestedClockOut
      : formatInputTime(selectedRecord.clockOutAt);

    const newClockIn = finalClockIn
      ? indiaTimeToISO(selectedRecord.dateKey, finalClockIn)
      : null;

    const newClockOut = finalClockOut
      ? indiaTimeToISO(selectedRecord.dateKey, finalClockOut)
      : null;

    if (newClockIn && newClockOut) {
      if (new Date(newClockOut) <= new Date(newClockIn)) {
        setCorrectionMessage("Clock-out must be after clock-in.");
        return;
      }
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

  // Calendar Data
  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();

  const firstDay = new Date(
    calendarYear,
    calendarMonthIndex,
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarYear,
    calendarMonthIndex + 1,
    0
  ).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  // Attendance Records by Date
  const attendanceByDate = attendance.reduce((records, item) => {
    records[item.dateKey] = item;
    return records;
  }, {});

  // Holidays by Date
  const holidaysByDate = holidays.reduce((records, holiday) => {
    const dateKey = holiday.date
      ? new Date(holiday.date).toISOString().slice(0, 10)
      : "";

    if (dateKey) {
      records[dateKey] = holiday;
    }

    return records;
  }, {});

  // Calendar Date Key
  const getDateKey = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
  };

  // Change Calendar Month
  const changeMonth = (direction) => {
    setCalendarMonth(
      new Date(calendarYear, calendarMonthIndex + direction, 1)
    );
  };

  // Calendar Status Styles
  const getCalendarStatusStyle = (status) => {
    const styles = {
      Present: "bg-emerald-100 text-emerald-700 border-emerald-200",
      Late: "bg-orange-100 text-orange-700 border-orange-200",
      Incomplete: "bg-blue-100 text-blue-700 border-blue-200",
      Absent: "bg-rose-100 text-rose-700 border-rose-200",
      Holiday: "bg-purple-100 text-purple-700 border-purple-200",
    };

    return (
      styles[status] ||
      "bg-slate-50 text-slate-400 border-slate-100"
    );
  };

  // Today's Formatted Date
  const formattedToday = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your daily working hours and attendance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportAttendanceCSV}
            disabled={!attendance.length}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={() => {
              fetchAttendance();
              fetchCorrectionRequests();
              fetchHolidays();
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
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
            {formattedToday}
          </p>
        </div>
      </div>

      {/* Statistics */}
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
              <p className="text-sm text-slate-500">
                Total Working Hours
              </p>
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

      {/* Monthly Attendance Calendar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Attendance Calendar
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View your monthly attendance and holidays.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => changeMonth(-1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>

            <h3 className="min-w-32 text-center font-semibold text-slate-800">
              {calendarMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </h3>

            <button
              onClick={() => changeMonth(1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Status Legend */}
        <div className="mt-5 flex flex-wrap gap-4">
          {[
            { label: "Present", color: "bg-emerald-500" },
            { label: "Late", color: "bg-orange-500" },
            { label: "Incomplete", color: "bg-blue-500" },
            { label: "Absent", color: "bg-rose-500" },
            { label: "Holiday", color: "bg-purple-500" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${item.color}`}
              />
              <span className="text-xs font-medium text-slate-600">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="mt-5 grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-semibold text-slate-400"
              >
                {day}
              </div>
            )
          )}

          {calendarDays.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} />;
            }

            const dateKey = getDateKey(
              calendarYear,
              calendarMonthIndex,
              day
            );

            const record = attendanceByDate[dateKey];
            const holiday = holidaysByDate[dateKey];

            const status = holiday ? "Holiday" : record?.status;
            const isToday = dateKey === today;

            return (
              <div
                key={dateKey}
                title={
                  holiday
                    ? `${holiday.title}: ${holiday.description || "Holiday"}`
                    : status || "No attendance record"
                }
                className={`flex min-h-16 flex-col items-center justify-center rounded-xl border p-2 sm:min-h-20 ${
                  status
                    ? getCalendarStatusStyle(status)
                    : "border-slate-100 bg-slate-50 text-slate-500"
                } ${
                  isToday
                    ? "ring-2 ring-violet-400 ring-offset-1"
                    : ""
                }`}
              >
                <span className="text-sm font-semibold">{day}</span>

                {status && (
                  <span className="mt-1 hidden text-[10px] font-semibold sm:block">
                    {status}
                  </span>
                )}

                {status && (
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-current sm:hidden" />
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Purple indicates a holiday. Highlighted outline indicates today.
        </p>
      </div>

      {/* Incomplete Attendance Alert */}
      {hasClockedIn && !hasClockedOut && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle
            size={22}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>
            <h3 className="font-semibold text-amber-800">
              Incomplete Attendance Session
            </h3>
            <p className="mt-1 text-sm text-amber-700">
              You have clocked in but haven't clocked out yet.
              Please remember to clock out before ending your workday.
            </p>
          </div>
        </div>
      )}

      {/* Daily Attendance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-800">
          Daily Attendance
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Record your starting and ending time for today.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              disabled={
                !hasClockedIn ||
                hasClockedOut ||
                actionLoading ||
                loading
              }
              onClick={() => handleAttendance("clock-out")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <LogOut size={18} />
              {hasClockedOut ? "Clocked Out" : "Clock Out"}
            </button>
          </div>
        </div>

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
            <Clock
              className="mx-auto mb-3 text-slate-400"
              size={32}
            />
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
                  {[
                    "Date",
                    "Clock In",
                    "Clock Out",
                    "Duration",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {attendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {new Date(
                        `${record.dateKey}T00:00:00`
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
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          record.status
                        )}`}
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
        <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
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

          <form
            onSubmit={handleCorrectionSubmit}
            className="mt-6 space-y-5"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Correction Type
              </label>

              <select
                value={correctionType}
                onChange={(e) => {
                  setCorrectionType(e.target.value);
                  setCorrectionMessage("");
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              >
                <option value="Missing Clock-In">Missing Clock-In</option>
                <option value="Missing Clock-Out">Missing Clock-Out</option>
                <option value="Incorrect Time">Incorrect Time</option>
              </select>
            </div>

            {(correctionType === "Missing Clock-In" ||
              correctionType === "Incorrect Time") && (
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
            )}

            {(correctionType === "Missing Clock-Out" ||
              correctionType === "Incorrect Time") && (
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
            )}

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

            {correctionMessage && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                {correctionMessage}
              </div>
            )}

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
            <FileEdit
              className="mx-auto mb-3 text-slate-400"
              size={30}
            />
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
