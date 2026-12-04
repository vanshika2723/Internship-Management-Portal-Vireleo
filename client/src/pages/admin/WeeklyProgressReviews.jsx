
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  User,
  Mail,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  ExternalLink,
  Clock,
  ShieldCheck,
  Search,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  TrendingUp,
} from "lucide-react";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function WeeklyProgressReviews() {
  const [progressList, setProgressList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [decision, setDecision] = useState("Approved");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Report filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/weekly-progress/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch weekly submissions.");
      }

      setProgressList(data.progress || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleReview = async (e) => {
    e.preventDefault();

    if (!selectedProgress) return;

    if (
      ["Rejected", "Needs Revision"].includes(decision) &&
      !feedback.trim()
    ) {
      setError("Please provide feedback for this decision.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/weekly-progress/review/${selectedProgress._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ decision, feedback }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Review submission failed.");
      }

      setSuccess(data.message || "Weekly progress reviewed successfully.");
      setSelectedProgress(null);
      setFeedback("");
      setDecision("Approved");

      await fetchProgress();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filter weekly reports
  const filteredProgress = useMemo(() => {
    return progressList.filter((item) => {
      const intern = item.intern || {};
      const weeklyTask = item.weeklyTask || {};

      const searchText = search.toLowerCase();

      const matchesSearch =
        (intern.fullName || "").toLowerCase().includes(searchText) ||
        (intern.email || "").toLowerCase().includes(searchText) ||
        (weeklyTask.title || "").toLowerCase().includes(searchText) ||
        (weeklyTask.weekLabel || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const submittedDate = item.submittedAt
        ? new Date(item.submittedAt)
        : null;

      const matchesStartDate =
        !startDate ||
        (submittedDate && submittedDate >= new Date(`${startDate}T00:00:00`));

      const matchesEndDate =
        !endDate ||
        (submittedDate && submittedDate <= new Date(`${endDate}T23:59:59`));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [progressList, search, statusFilter, startDate, endDate]);

  // Report statistics
  const totalSubmissions = filteredProgress.length;

  const pendingCount = filteredProgress.filter(
    (item) => item.status === "Pending Review"
  ).length;

  const countedCount = filteredProgress.filter(
    (item) => item.isCounted
  ).length;

  const rejectedCount = filteredProgress.filter(
    (item) => item.status === "Rejected"
  ).length;

  const revisionCount = filteredProgress.filter(
    (item) => item.status === "Needs Revision"
  ).length;

  const approvedCount = filteredProgress.filter(
    (item) =>
      item.status === "Approved / Counted" ||
      (item.isCounted && item.status !== "Rejected")
  ).length;

  const totalDeliverables = filteredProgress.reduce(
    (total, item) => total + (item.submittedRequirements?.length || 0),
    0
  );

  const totalMissingItems = filteredProgress.reduce(
    (total, item) => total + (item.missingItems?.length || 0),
    0
  );

  const completionRate =
    totalSubmissions > 0
      ? Math.round((countedCount / totalSubmissions) * 100)
      : 0;

  const getExportData = () => {
    return filteredProgress.map((item) => ({
      Intern: item.intern?.fullName || "Unknown Intern",
      Email: item.intern?.email || "N/A",
      "Week Label": item.weeklyTask?.weekLabel || "N/A",
      "Weekly Task": item.weeklyTask?.title || "N/A",
      "Start Date": item.weeklyTask?.startDate
        ? new Date(item.weeklyTask.startDate).toLocaleDateString("en-IN")
        : "N/A",
      "End Date": item.weeklyTask?.endDate
        ? new Date(item.weeklyTask.endDate).toLocaleDateString("en-IN")
        : "N/A",
      "Submitted Date": item.submittedAt
        ? new Date(item.submittedAt).toLocaleDateString("en-IN")
        : "N/A",
      Status: item.status || "N/A",
      "Week Counted": item.isCounted ? "Yes" : "No",
      "Submitted Deliverables": item.submittedRequirements?.length || 0,
      "Missing Items": item.missingItems?.length || 0,
      "Admin Feedback": item.adminFeedback || "N/A",
    }));
  };

  const downloadCSV = () => {
    const rows = getExportData();

    if (!rows.length) {
      setError("No weekly reports available to export.");
      return;
    }

    const headers = Object.keys(rows[0]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((header) => `"${String(row[header]).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "weekly-progress-reports.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const downloadExcel = () => {
    const rows = getExportData();

    if (!rows.length) {
      setError("No weekly reports available to export.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Weekly Progress"
    );

    XLSX.writeFile(workbook, "weekly-progress-reports.xlsx");
  };

  const downloadPDF = () => {
    const rows = getExportData();

    if (!rows.length) {
      setError("No weekly reports available to export.");
      return;
    }

    const doc = new jsPDF("landscape");

    doc.setFontSize(18);
    doc.text("Weekly Progress Reports", 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Total: ${totalSubmissions} | Approved: ${approvedCount} | Pending: ${pendingCount} | Counted: ${countedCount}`,
      14,
      23
    );

    autoTable(doc, {
      startY: 30,
      head: [
        [
          "Intern",
          "Week",
          "Task",
          "Submitted",
          "Status",
          "Deliverables",
          "Missing",
          "Counted",
        ],
      ],
      body: rows.map((row) => [
        row.Intern,
        row["Week Label"],
        row["Weekly Task"],
        row["Submitted Date"],
        row.Status,
        row["Submitted Deliverables"],
        row["Missing Items"],
        row["Week Counted"],
      ]),
      styles: {
        fontSize: 7,
        cellPadding: 3,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [109, 40, 217],
      },
    });

    doc.save("weekly-progress-reports.pdf");
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved / Counted":
        return "bg-emerald-50 text-emerald-700";
      case "Pending Review":
        return "bg-blue-50 text-blue-700";
      case "Incomplete":
        return "bg-amber-50 text-amber-700";
      case "Rejected":
        return "bg-red-50 text-red-700";
      case "Needs Revision":
        return "bg-orange-50 text-orange-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const renderRequirements = (requirements) => {
    if (!requirements?.length) {
      return (
        <p className="text-sm text-slate-400">
          No weekly deliverables submitted.
        </p>
      );
    }

    return (
      <div className="space-y-3">
        {requirements.map((item, index) => (
          <div
            key={`${item.requirementType}-${index}`}
            className="rounded-xl border border-slate-100 bg-slate-50 p-3"
          >
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {item.requirementType}
            </p>

            <a
              href={item.value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 break-all text-sm font-medium text-violet-600 hover:underline"
            >
              {item.value}
              <ExternalLink size={14} className="shrink-0" />
            </a>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-600">
              Admin Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              Weekly Progress Reports
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor intern weekly submissions, review status and deliverables.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCSV}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <Download size={16} />
              CSV
            </button>

            <button
              type="button"
              onClick={downloadExcel}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-emerald-700 shadow-sm hover:bg-emerald-50"
            >
              <FileSpreadsheet size={16} />
              Excel
            </button>

            <button
              type="button"
              onClick={downloadPDF}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-red-600 shadow-sm hover:bg-red-50"
            >
              <FileText size={16} />
              PDF
            </button>

            <button
              type="button"
              onClick={fetchProgress}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {/* Report Statistics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Submissions</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {totalSubmissions}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Pending Reviews</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {pendingCount}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Weeks Counted</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {countedCount}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Counted Rate</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {completionRate}%
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Approved", value: approvedCount, color: "text-emerald-600" },
            { label: "Rejected", value: rejectedCount, color: "text-red-600" },
            { label: "Needs Revision", value: revisionCount, color: "text-orange-600" },
            { label: "Missing Items", value: totalMissingItems, color: "text-amber-600" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className={`mt-1 text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={19} className="text-violet-600" />
            <h2 className="font-semibold text-slate-800">
              Weekly Report Filters
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search intern or weekly task..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved / Counted">Approved / Counted</option>
              <option value="Rejected">Rejected</option>
              <option value="Needs Revision">Needs Revision</option>
              <option value="Incomplete">Incomplete</option>
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
              aria-label="Start date"
            />

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
              aria-label="End date"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Showing <strong>{filteredProgress.length}</strong> of{" "}
              <strong>{progressList.length}</strong> submissions
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setStartDate("");
                setEndDate("");
              }}
              className="text-sm font-semibold text-violet-600 hover:text-violet-800"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Deliverables Summary */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold text-slate-800">
            Deliverables Summary
          </h2>
          <p className="text-sm text-slate-500">
            Total submitted deliverables in the filtered reports
          </p>
          <div className="mt-4 flex flex-wrap gap-8">
            <div>
              <p className="text-2xl font-bold text-violet-600">
                {totalDeliverables}
              </p>
              <p className="text-xs text-slate-500">Submitted Deliverables</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">
                {totalMissingItems}
              </p>
              <p className="text-xs text-slate-500">Missing Items</p>
            </div>
          </div>
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={34}
              className="animate-spin text-violet-600"
            />
          </div>
        ) : filteredProgress.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <ClipboardList
              size={34}
              className="mx-auto mb-4 text-violet-500"
            />
            <h3 className="text-lg font-semibold text-slate-800">
              No weekly reports found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your filters or wait for intern submissions.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredProgress.map((item) => {
              const intern = item.intern || {};
              const weeklyTask = item.weeklyTask || {};

              return (
                <div
                  key={item._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                          {weeklyTask.weekLabel || "Weekly Task"}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <h2 className="text-lg font-bold text-slate-900">
                        {weeklyTask.title || "Untitled Weekly Task"}
                      </h2>

                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span className="flex items-center gap-2">
                          <User size={15} />
                          {intern.fullName || "Unknown Intern"}
                        </span>

                        <span className="flex items-center gap-2">
                          <Mail size={15} />
                          {intern.email || "No email"}
                        </span>

                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {weeklyTask.startDate
                            ? new Date(weeklyTask.startDate).toLocaleDateString("en-IN")
                            : "N/A"}
                          {" - "}
                          {weeklyTask.endDate
                            ? new Date(weeklyTask.endDate).toLocaleDateString("en-IN")
                            : "N/A"}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-sm text-slate-400">
                      Submitted:{" "}
                      {item.submittedAt
                        ? new Date(item.submittedAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 lg:grid-cols-2">
                    <div>
                      <h3 className="mb-3 font-semibold text-slate-800">
                        Submitted Deliverables
                      </h3>
                      {renderRequirements(item.submittedRequirements)}
                    </div>

                    <div>
                      <h3 className="mb-3 font-semibold text-slate-800">
                        Mandatory Items
                      </h3>

                      {item.missingItems?.length > 0 ? (
                        <ul className="space-y-2">
                          {item.missingItems.map((missing, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-sm text-amber-700"
                            >
                              <AlertCircle size={16} className="mt-0.5 shrink-0" />
                              {missing}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="flex items-center gap-2 text-sm text-emerald-700">
                          <CheckCircle size={17} />
                          All mandatory items submitted.
                        </p>
                      )}

                      {item.adminFeedback && (
                        <div className="mt-4 rounded-xl bg-slate-50 p-3">
                          <p className="text-xs font-semibold text-slate-500">
                            Previous Admin Feedback
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {item.adminFeedback}
                          </p>
                        </div>
                      )}

                      {/* Previous Submission History */}
                      {item.submissionHistory?.length > 0 && (
                        <div className="mt-5">
                          <h4 className="mb-3 font-semibold text-slate-800">
                            Previous Submission History
                          </h4>

                          <div className="space-y-3">
                            {item.submissionHistory
                              .slice()
                              .reverse()
                              .map((history, index) => (
                                <div
                                  key={index}
                                  className="rounded-xl border border-slate-200 bg-white p-4"
                                >
                                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm font-semibold text-slate-700">
                                      Previous Submission{" "}
                                      {item.submissionHistory.length - index}
                                    </span>

                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                      {history.status || "Submitted"}
                                    </span>
                                  </div>

                                  <p className="mb-3 text-xs text-slate-500">
                                    Submitted:{" "}
                                    {history.submittedAt
                                      ? new Date(history.submittedAt).toLocaleString("en-IN")
                                      : "N/A"}
                                  </p>

                                  <div className="space-y-2">
                                    {(history.submittedRequirements || []).map(
                                      (requirement, reqIndex) => (
                                        <div key={reqIndex}>
                                          <p className="text-xs font-semibold text-slate-500">
                                            {requirement.requirementType}
                                          </p>

                                          <a
                                            href={requirement.value}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="break-all text-sm text-violet-600 hover:underline"
                                          >
                                            {requirement.value}
                                          </a>
                                        </div>
                                      )
                                    )}
                                  </div>

                                  {history.adminFeedback && (
                                    <div className="mt-3 rounded-lg bg-amber-50 p-3">
                                      <p className="text-xs font-semibold text-amber-700">
                                        Admin Feedback
                                      </p>
                                      <p className="mt-1 text-sm text-slate-700">
                                        {history.adminFeedback}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
                    <p className="text-xs text-slate-500">
                      {item.isCounted
                        ? "This week has been counted."
                        : "Review this weekly submission when ready."}
                    </p>

                    <button
                      type="button"
                      disabled={
                        item.isCounted || item.status !== "Pending Review"
                      }
                      onClick={() => {
                        setSelectedProgress(item);
                        setDecision("Approved");
                        setFeedback("");
                        setError("");
                      }}
                      className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {item.isCounted ? "Week Counted" : "Review Submission"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Admin Review Form */}
        {selectedProgress && (
          <div className="mt-8 rounded-2xl border border-violet-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <p className="text-sm font-medium text-violet-600">
                Admin Review
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {selectedProgress.weeklyTask?.weekLabel || "Weekly Submission"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Intern: {selectedProgress.intern?.fullName || "Unknown"}
              </p>
            </div>

            <form onSubmit={handleReview} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Review Decision
                </label>

                <select
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                >
                  <option value="Approved">Approve & Count Week</option>
                  <option value="Rejected">Reject Submission</option>
                  <option value="Needs Revision">Request Revision</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Admin Feedback{" "}
                  {decision !== "Approved" && (
                    <span className="text-red-500">*</span>
                  )}
                </label>

                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                  placeholder="Write feedback for the intern..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : decision === "Approved" ? (
                    <CheckCircle size={18} />
                  ) : decision === "Rejected" ? (
                    <XCircle size={18} />
                  ) : (
                    <RefreshCw size={18} />
                  )}
                  Submit Review
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedProgress(null);
                    setFeedback("");
                    setError("");
                  }}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
