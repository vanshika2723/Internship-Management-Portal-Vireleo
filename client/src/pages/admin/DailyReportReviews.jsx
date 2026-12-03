
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ExternalLink,
  CalendarDays,
  User,
  Clock,
  MessageSquare,
  X,
  Loader2,
  AlertCircle,
  History,
  GitBranch,
  ChevronDown,
  ChevronUp,
  Paperclip,
  FileText,
} from "lucide-react";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DailyReportReviews = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewStatus, setReviewStatus] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [showVersions, setShowVersions] = useState(true);
  const [showReviewHistory, setShowReviewHistory] = useState(true);

  const token = localStorage.getItem("vimp_token");

  const fetchReports = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API}/daily-reports/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReports(
        Array.isArray(response.data)
          ? response.data
          : response.data.reports || []
      );
    } catch (error) {
      console.error("Error fetching daily reports:", error);
      setMessage(
        error.response?.data?.message || "Unable to load daily reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const openReview = (report, status) => {
    setSelectedReport(report);
    setReviewStatus(status);
    setFeedback("");
    setMessage("");
  };

  const submitReview = async () => {
    if (
      ["Rejected", "Needs Revision"].includes(reviewStatus) &&
      !feedback.trim()
    ) {
      setMessage("Please enter feedback for this decision.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      await axios.patch(
        `${API}/daily-reports/review/${selectedReport._id}`,
        {
          status: reviewStatus,
          adminFeedback: feedback.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSelectedReport(null);
      setFeedback("");
      setReviewStatus("");
      setMessage("Report reviewed successfully.");

      await fetchReports();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReports = reports.filter((report) => {
    const intern = report.internId || {};

    const searchText = [
      intern.fullName,
      intern.email,
      report.workCompleted,
      report.tasksWorked,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || report.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Needs Revision":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const canReview = ["Submitted", "Pending"].includes(
    selectedReport?.status
  );

  const renderReportContent = (report) => {
    const fields = [
      ["Work Completed", report.workCompleted],
      ["Tasks Worked On", report.tasksWorked],
      ["Challenges / Blockers", report.challenges],
      ["Plan for Tomorrow", report.tomorrowPlan],
    ];

    return (
      <div className="space-y-3">
        {fields.map(([label, value]) => (
          <div key={label}>
            <p className="mb-1 text-sm font-semibold text-slate-700">
              {label}
            </p>
            <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {value || "Not provided"}
            </p>
          </div>
        ))}
        {/* Uploaded Evidence */}
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Paperclip size={16} className="text-violet-600" />
            Uploaded Evidence
          </p>

          {report.evidence?.length > 0 ? (
            <div className="space-y-2">
              {report.evidence.map((file, index) => (
                <div
                  key={`${file.fileUrl}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText
                      size={20}
                      className="shrink-0 text-violet-600"
                    />

                    <div className="min-w-0">
                      <p className="break-all text-sm font-medium text-slate-700">
                        {file.fileName || "Evidence File"}
                      </p>

                      <p className="text-xs text-slate-400">
                        {file.mimeType || "Uploaded file"}
                      </p>
                    </div>
                  </div>

                  {file.fileUrl ? (
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                    >
                      View File
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span className="text-xs text-red-500">
                      File link unavailable
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-400">
              No evidence uploaded.
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Project Link", report.projectLink],
            ["GitHub / Commit Link", report.commitLink],
          ].map(([label, url]) => (
            <div key={label}>
              <p className="mb-1 text-sm font-semibold text-slate-700">
                {label}
              </p>

              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 break-all text-sm text-violet-600 hover:underline"
                >
                  Open Link <ExternalLink size={14} />
                </a>
              ) : (
                <p className="text-sm text-slate-400">
                  Not provided
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Daily Report Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review daily progress reports submitted by interns.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Message */}
      {message && !selectedReport && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-700">
          <AlertCircle size={17} />
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Total Reports",
            value: reports.length,
            icon: ClipboardList,
            color: "text-blue-600",
          },
          {
            label: "Submitted",
            value: reports.filter((r) =>
              ["Submitted", "Pending"].includes(r.status)
            ).length,
            icon: Clock,
            color: "text-orange-600",
          },
          {
            label: "Accepted",
            value: reports.filter((r) => r.status === "Accepted").length,
            icon: CheckCircle2,
            color: "text-green-600",
          },
          {
            label: "Needs Revision",
            value: reports.filter(
              (r) => r.status === "Needs Revision"
            ).length,
            icon: RotateCcw,
            color: "text-purple-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>
                <Icon size={19} className={item.color} />
              </div>

              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search intern or report..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
        >
          <option value="All">All Status</option>
          <option value="Submitted">Submitted</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Needs Revision">Needs Revision</option>
        </select>
      </div>

      {/* Reports Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2
              className="animate-spin text-violet-600"
              size={30}
            />
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />
            <h3 className="font-semibold text-slate-700">
              No daily reports found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Submitted reports will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Intern</th>
                  <th className="px-5 py-4">Report Date</th>
                  <th className="px-5 py-4">Work Summary</th>
                  <th className="px-5 py-4">Version</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => {
                  const intern = report.internId || {};

                  return (
                    <tr
                      key={report._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                            <User size={17} />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {intern.fullName || "Unknown Intern"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {intern.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {report.dateKey ||
                            formatDate(report.createdAt)}
                        </div>
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {report.workCompleted || "No description"}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {report.tasksWorked || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                          v{report.version || 1}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            report.status
                          )}`}
                        >
                          {report.status || "Pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setReviewStatus("");
                            setMessage("");
                          }}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                          View Report
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Details Modal */}
      {selectedReport && !reviewStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Daily Report Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedReport.internId?.fullName || "Intern"} ·{" "}
                  {selectedReport.dateKey}
                </p>

                <span className="mt-2 inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  Current Version: v{selectedReport.version || 1}
                </span>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Current Submission */}
            <div className="mb-5">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <ClipboardList size={18} className="text-violet-600" />
                Latest Submission
              </h3>

              {renderReportContent(selectedReport)}
            </div>

            {/* Previous Admin Feedback */}
            {selectedReport.adminFeedback && (
              <div className="mb-5">
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Latest Admin Feedback
                </p>

                <p className="rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                  {selectedReport.adminFeedback}
                </p>
              </div>
            )}

            {/* Previous Versions */}
            <div className="mb-5 border-t border-slate-100 pt-4">
              <button
                onClick={() => setShowVersions(!showVersions)}
                className="flex w-full items-center justify-between"
              >
                <span className="flex items-center gap-2 font-bold text-slate-800">
                  <History size={18} className="text-violet-600" />
                  Previous Versions (
                  {selectedReport.previousVersions?.length || 0})
                </span>

                {showVersions ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>

              {showVersions && (
                <div className="mt-4 space-y-4">
                  {!selectedReport.previousVersions?.length ? (
                    <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                      No previous versions available.
                    </p>
                  ) : (
                    [...selectedReport.previousVersions]
                      .reverse()
                      .map((version, index) => (
                        <div
                          key={`${version.version}-${index}`}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h4 className="flex items-center gap-2 font-semibold text-slate-800">
                              <GitBranch
                                size={16}
                                className="text-violet-600"
                              />
                              Version {version.version}
                            </h4>

                            <span className="text-xs text-slate-500">
                              Submitted:{" "}
                              {formatDate(version.submittedAt)}
                            </span>
                          </div>

                          {renderReportContent(version)}
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>

            {/* Review History */}
            <div className="mb-5 border-t border-slate-100 pt-4">
              <button
                onClick={() =>
                  setShowReviewHistory(!showReviewHistory)
                }
                className="flex w-full items-center justify-between"
              >
                <span className="flex items-center gap-2 font-bold text-slate-800">
                  <Clock size={18} className="text-violet-600" />
                  Review History (
                  {selectedReport.reviewHistory?.length || 0})
                </span>

                {showReviewHistory ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>

              {showReviewHistory && (
                <div className="mt-4 space-y-3">
                  {!selectedReport.reviewHistory?.length ? (
                    <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                      No review history available.
                    </p>
                  ) : (
                    [...selectedReport.reviewHistory]
                      .reverse()
                      .map((review, index) => (
                        <div
                          key={`${review.versionReviewed}-${index}`}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                review.status
                              )}`}
                            >
                              {review.status}
                            </span>

                            <span className="text-xs text-slate-500">
                              {formatDate(review.reviewedAt)}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                            <span>
                              Reviewed by:{" "}
                              {review.reviewedBy?.fullName ||
                                review.reviewedBy?.email ||
                                "Admin"}
                            </span>

                            <span>
                              Version: v{review.versionReviewed || 1}
                            </span>
                          </div>

                          {review.feedback && (
                            <div className="mt-3 rounded-lg bg-slate-50 p-3">
                              <p className="mb-1 text-xs font-semibold text-slate-500">
                                Admin Feedback
                              </p>
                              <p className="whitespace-pre-wrap text-sm text-slate-700">
                                {review.feedback}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>

            {/* Review Actions */}
            {canReview ? (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  onClick={() =>
                    openReview(selectedReport, "Accepted")
                  }
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                >
                  <CheckCircle2 size={16} />
                  Accept
                </button>

                <button
                  onClick={() =>
                    openReview(selectedReport, "Rejected")
                  }
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  <XCircle size={16} />
                  Reject
                </button>

                <button
                  onClick={() =>
                    openReview(selectedReport, "Needs Revision")
                  }
                  className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  <RotateCcw size={16} />
                  Request Revision
                </button>
              </div>
            ) : (
              <p className="border-t border-slate-100 pt-4 text-sm text-slate-500">
                This report has already been reviewed. New review actions
                are available only after a new submission.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Review Feedback Modal */}
      {selectedReport && reviewStatus && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {reviewStatus} Report
              </h2>

              <button
                onClick={() => {
                  setReviewStatus("");
                  setFeedback("");
                  setMessage("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mb-3 text-sm text-slate-500">
              {reviewStatus === "Accepted"
                ? "You can add optional feedback for the intern."
                : "Please provide feedback explaining your decision."}
            </p>

            <div className="relative">
              <MessageSquare
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />

              <textarea
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write admin feedback..."
                className="w-full resize-none rounded-lg border border-slate-200 p-3 pl-10 text-sm outline-none focus:border-violet-500"
              />
            </div>

            {message && (
              <p className="mt-2 text-sm text-red-600">
                {message}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => {
                  setReviewStatus("");
                  setFeedback("");
                  setMessage("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={submitReview}
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyReportReviews;
