
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Users,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  CalendarDays,
  Pencil,
  X,
  Download,
  Save,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AttendanceManagement() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Export loading states
  const [excelLoading, setExcelLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Correction states
  const [editRecord, setEditRecord] = useState(null);
  const [clockIn, setClockIn] = useState("");
  const [clockOut, setClockOut] = useState("");
  const [editStatus, setEditStatus] = useState("Incomplete");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [correctionError, setCorrectionError] = useState("");

  const token = localStorage.getItem("vimp_token");

  // Fetch attendance records
  const fetchAttendance = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/attendance/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch attendance.");
      }

      setRecords(data.attendance || []);
    } catch (err) {
      setError(err.message || "Unable to load attendance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Search and date filter
  const filteredRecords = records.filter((record) => {
    const intern = record.internId || {};
    const query = search.toLowerCase();

    const matchesSearch =
      (intern.fullName || "").toLowerCase().includes(query) ||
      (intern.email || "").toLowerCase().includes(query);

    const matchesDate =
      !dateFilter || record.dateKey === dateFilter;

    return matchesSearch && matchesDate;
  });

  // Statistics
  const presentCount = records.filter(
    (record) => record.status === "Present"
  ).length;

  const lateCount = records.filter(
    (record) => record.status === "Late"
  ).length;

  const incompleteCount = records.filter(
    (record) => record.status === "Incomplete"
  ).length;

  const absentCount = records.filter(
    (record) => record.status === "Absent"
  ).length;

  const internCount = new Set(
    records
      .map((record) => record.internId?._id)
      .filter(Boolean)
  ).size;

  // Format time
  const formatTime = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Format duration
  const formatDuration = (minutes) => {
    if (minutes === undefined || minutes === null) return "--";

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${hours}h ${mins}m`;
  };

  // Convert timestamp to local datetime input
  const toLocalDateTime = (date) => {
    if (!date) return "";

    const d = new Date(date);
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - offset * 60000);

    return localDate.toISOString().slice(0, 16);
  };

  // Attendance status colors
  const statusStyle = (status) => {
    const styles = {
      Present: "bg-emerald-100 text-emerald-700",
      Late: "bg-orange-100 text-orange-700",
      Incomplete: "bg-blue-100 text-blue-700",
      Absent: "bg-rose-100 text-rose-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  // Open correction modal
  const openCorrection = (record) => {
    setEditRecord(record);
    setClockIn(toLocalDateTime(record.clockInAt));
    setClockOut(toLocalDateTime(record.clockOutAt));
    setEditStatus(record.status || "Incomplete");
    setReason("");
    setCorrectionError("");
  };

  // Close correction modal
  const closeCorrection = () => {
    if (saving) return;

    setEditRecord(null);
    setCorrectionError("");
  };

  // Admin correction submit
  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();

    if (!editRecord) return;

    if (!reason.trim()) {
      setCorrectionError("Correction reason is required.");
      return;
    }

    const parsedClockIn = clockIn ? new Date(clockIn) : null;
    const parsedClockOut = clockOut ? new Date(clockOut) : null;

    if (
      parsedClockIn &&
      isNaN(parsedClockIn.getTime())
    ) {
      setCorrectionError("Invalid clock-in time.");
      return;
    }

    if (
      parsedClockOut &&
      isNaN(parsedClockOut.getTime())
    ) {
      setCorrectionError("Invalid clock-out time.");
      return;
    }

    if (
      parsedClockIn &&
      parsedClockOut &&
      parsedClockOut <= parsedClockIn
    ) {
      setCorrectionError("Clock-out must be after clock-in.");
      return;
    }

    const newClockIn = parsedClockIn
      ? parsedClockIn.toISOString()
      : null;

    const newClockOut = parsedClockOut
      ? parsedClockOut.toISOString()
      : null;

    setSaving(true);
    setCorrectionError("");

    try {
      const response = await fetch(
        `${API_URL}/attendance/correct/${editRecord._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            clockInAt: newClockIn,
            clockOutAt: newClockOut,
            status: editStatus,
            reason: reason.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to correct attendance."
        );
      }

      setEditRecord(null);
      setCorrectionError("");
      setReason("");

      await fetchAttendance();
    } catch (err) {
      setCorrectionError(
        err.message || "Attendance correction failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // Export Attendance Records CSV
  const exportAttendanceCSV = () => {
    if (!filteredRecords.length) {
      alert("No attendance records available to export.");
      return;
    }

    const headers = [
      "Intern Name",
      "Email",
      "Date",
      "Clock In",
      "Clock Out",
      "Working Hours",
      "Duration Minutes",
      "Status",
    ];

    const rows = filteredRecords.map((record) => [
      record.internId?.fullName || "Unknown Intern",
      record.internId?.email || "No email",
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
      formatDuration(record.durationMinutes ?? 0),
      record.durationMinutes ?? 0,
      record.status || "Incomplete",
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
    link.download = "Vireleo_Attendance_Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Common Excel and PDF download function
  const downloadReport = async (format) => {
    const isExcel = format === "excel";

    if (isExcel) {
      setExcelLoading(true);
    } else {
      setPdfLoading(true);
    }

    try {
      const response = await fetch(
        `${API_URL}/attendance/export/${format}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        let message = `${format.toUpperCase()} export failed.`;

        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          // Keep default error message if response is not JSON.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download =
        format === "excel"
          ? "Vireleo_Attendance_Report.xlsx"
          : "Vireleo_Attendance_Report.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || `Unable to download ${format.toUpperCase()}.`);
    } finally {
      if (isExcel) {
        setExcelLoading(false);
      } else {
        setPdfLoading(false);
      }
    }
  };

  // Export Excel
  const exportAttendanceExcel = () => {
    downloadReport("excel");
  };

  // Export PDF
  const exportAttendancePDF = () => {
    downloadReport("pdf");
  };

  // Stats cards
  const stats = [
    {
      label: "Total Records",
      value: records.length,
      icon: ClipboardList,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Present",
      value: presentCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Late",
      value: lateCount,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Incomplete",
      value: incompleteCount,
      icon: AlertCircle,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Absent",
      value: absentCount,
      icon: AlertCircle,
      color: "bg-rose-50 text-rose-600",
    },
    {
      label: "Interns Recorded",
      value: internCount,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor intern attendance and working hours.
          </p>
        </div>

        {/* Export and Refresh Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportAttendanceCSV}
            disabled={filteredRecords.length === 0 || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            onClick={exportAttendanceExcel}
            disabled={excelLoading || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {excelLoading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {excelLoading ? "Exporting..." : "Export Excel"}
          </button>

          <button
            onClick={exportAttendancePDF}
            disabled={pdfLoading || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pdfLoading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {pdfLoading ? "Exporting..." : "Export PDF"}
          </button>

          <button
            onClick={fetchAttendance}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500">
                    {stat.label}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-2.5 ${stat.color}`}>
                  <Icon size={19} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search intern name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div className="relative">
            <CalendarDays
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-600 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>
        </div>

        {dateFilter && (
          <button
            onClick={() => setDateFilter("")}
            className="mt-3 text-sm font-medium text-violet-600 hover:text-violet-700"
          >
            Clear date filter
          </button>
        )}
      </div>

      {/* Attendance Records */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Attendance Records
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredRecords.length} record(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={28}
            />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <AlertCircle className="text-red-500" size={28} />
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchAttendance}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
            >
              Retry
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-14 text-center">
            <ClipboardList
              className="mx-auto text-slate-300"
              size={36}
            />
            <p className="mt-3 font-medium text-slate-600">
              No attendance records found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Records will appear here when interns clock in.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-semibold">Intern</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Clock In</th>
                    <th className="px-4 py-3 font-semibold">Clock Out</th>
                    <th className="px-4 py-3 font-semibold">Duration</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((record) => {
                    const intern = record.internId || {};

                    return (
                      <tr
                        key={record._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">
                            {intern.fullName || "Unknown Intern"}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            {intern.email || "No email"}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-sm text-slate-600">
                          {record.dateKey || "--"}
                        </td>

                        <td className="px-4 py-3 text-sm text-slate-600">
                          {formatTime(record.clockInAt)}
                        </td>

                        <td className="px-4 py-3 text-sm text-slate-600">
                          {formatTime(record.clockOutAt)}
                        </td>

                        <td className="px-4 py-3 text-sm text-slate-600">
                          {formatDuration(record.durationMinutes)}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                              record.status
                            )}`}
                          >
                            {record.status || "Incomplete"}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <button
                            onClick={() => openCorrection(record)}
                            className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700 hover:bg-violet-100"
                          >
                            <Pencil size={14} />
                            Correct
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-3 md:hidden">
              {filteredRecords.map((record) => {
                const intern = record.internId || {};

                return (
                  <div
                    key={record._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {intern.fullName || "Unknown Intern"}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {intern.email || "No email"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          record.status
                        )}`}
                      >
                        {record.status || "Incomplete"}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Date</p>
                        <p className="mt-1 text-slate-700">
                          {record.dateKey || "--"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Duration</p>
                        <p className="mt-1 text-slate-700">
                          {formatDuration(record.durationMinutes)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Clock In</p>
                        <p className="mt-1 text-slate-700">
                          {formatTime(record.clockInAt)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Clock Out</p>
                        <p className="mt-1 text-slate-700">
                          {formatTime(record.clockOutAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => openCorrection(record)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-100"
                    >
                      <Pencil size={14} />
                      Correct Attendance
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Admin Correction Modal */}
      {editRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Correct Attendance
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editRecord.internId?.fullName || "Intern"} ·{" "}
                  {editRecord.dateKey}
                </p>
              </div>

              <button
                onClick={closeCorrection}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCorrectionSubmit}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Clock In
                </label>
                <input
                  type="datetime-local"
                  value={clockIn}
                  onChange={(e) => setClockIn(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Clock Out
                </label>
                <input
                  type="datetime-local"
                  value={clockOut}
                  onChange={(e) => setClockOut(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Attendance Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Incomplete">Incomplete</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Correction Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  required
                  placeholder="Explain why this attendance record is being corrected..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {correctionError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{correctionError}</p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCorrection}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !reason.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? "Saving..." : "Save Correction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
