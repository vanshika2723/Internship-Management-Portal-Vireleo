
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  RotateCcw,
  Search,
  Eye,
  CalendarDays,
  UserRound,
  ExternalLink,
  X,
  LoaderCircle,
  AlertCircle,
  Code2,
  Globe,
  FileText,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const statusStyles = {
  Submitted: "bg-amber-50 text-amber-700 border-amber-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Needs Revision": "bg-orange-50 text-orange-700 border-orange-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DailyTaskReviews() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // Fetch actual submissions from backend
  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("vimp_token");

      const response = await fetch(`${API_URL}/task-submissions/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load submissions.");
      }

      setSubmissions(data.submissions || []);
    } catch (err) {
      setError(err.message || "Unable to fetch submissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  // Search and filter
  const filteredSubmissions = submissions.filter((item) => {
    const internName =
      item.intern?.name || item.intern?.fullName || "Unknown Intern";
    const email = item.intern?.email || "";
    const taskName = item.weeklyTask?.title || "Unknown Task";

    const matchesSearch =
      internName.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase()) ||
      taskName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = [
    {
      title: "Total Submissions",
      value: submissions.length,
      subtitle: "All daily task reports",
      icon: ClipboardList,
      bg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Pending Review",
      value: submissions.filter((s) => s.status === "Submitted").length,
      subtitle: "Awaiting your review",
      icon: Clock,
      bg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
    {
      title: "Accepted",
      value: submissions.filter((s) => s.status === "Accepted").length,
      subtitle: "Successfully reviewed",
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Needs Revision",
      value: submissions.filter((s) => s.status === "Needs Revision").length,
      subtitle: "Returned to interns",
      icon: RotateCcw,
      bg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  // Review submission
  const handleReview = async (status) => {
    if (!selectedSubmission) return;

    if (
      (status === "Needs Revision" || status === "Rejected") &&
      !feedback.trim()
    ) {
      setError("Please provide feedback before returning or rejecting a submission.");
      return;
    }

    try {
      setReviewLoading(true);
      setError("");

      const token = localStorage.getItem("vimp_token");

      const response = await fetch(
        `${API_URL}/task-submissions/review/${selectedSubmission._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            adminFeedback: feedback.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Review action failed.");
      }

      // Update row without refreshing entire page
      setSubmissions((prev) =>
        prev.map((item) =>
          item._id === selectedSubmission._id
            ? {
                ...item,
                status,
                adminFeedback: feedback.trim(),
                reviewedAt: new Date().toISOString(),
              }
            : item
        )
      );

      setSelectedSubmission(null);
      setFeedback("");
    } catch (err) {
      setError(err.message || "Unable to submit review.");
    } finally {
      setReviewLoading(false);
    }
  };

  const openSubmission = (item) => {
    setSelectedSubmission(item);
    setFeedback(item.adminFeedback || "");
    setError("");
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-7">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-indigo-600">
              Admin Workspace / Reviews
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Daily Task Reviews
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Review intern progress, check submissions and provide feedback.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <CalendarDays size={17} className="text-indigo-500" />
            <span>
              {new Date().toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Error message */}
        {error && !selectedSubmission && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              onClick={fetchSubmissions}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                      {loading ? "—" : stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <Icon size={21} className={stat.iconColor} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-500">{stat.subtitle}</p>
              </div>
            );
          })}
        </div>

        {/* Submission Section */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Section Heading */}
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Submission List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage and review daily task submissions from interns.
            </p>

            {/* Search and Filter */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search intern, email or task..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="relative sm:w-48">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="All">All Status</option>
                  <option value="Submitted">Pending Review</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Needs Revision">Needs Revision</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <button
                onClick={fetchSubmissions}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={16} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  {["Intern", "Assigned Task", "Day / Week", "Submitted On", "Status", "Action"].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <LoaderCircle className="mx-auto animate-spin text-indigo-500" size={25} />
                      <p className="mt-3 text-sm text-slate-500">
                        Loading submissions...
                      </p>
                    </td>
                  </tr>
                ) : filteredSubmissions.length > 0 ? (
                  filteredSubmissions.map((item) => {
                    const internName =
                      item.intern?.name ||
                      item.intern?.fullName ||
                      "Unknown Intern";

                    return (
                      <tr key={item._id} className="transition hover:bg-slate-50/80">
                        {/* Intern */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                              {internName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {internName}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {item.intern?.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Task */}
                        <td className="px-5 py-4">
                          <p className="max-w-[220px] text-sm font-medium text-slate-700">
                            {item.weeklyTask?.title || "Weekly Task"}
                          </p>
                        </td>

                        {/* Day / Week */}
                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-700">{item.day}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {item.weeklyTask?.weekLabel || "—"}
                          </p>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(item.createdAt)}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium ${
                              statusStyles[item.status] || "bg-slate-50 text-slate-600 border-slate-200"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-5 py-4">
                          <button
                            onClick={() => openSubmission(item)}
                            className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-100"
                          >
                            <Eye size={15} />
                            View Submission
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-14 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <ClipboardList className="text-slate-400" size={22} />
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-slate-700">
                        No submissions found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {submissions.length === 0
                          ? "Intern submissions will appear here."
                          : "Try changing your search or status filter."}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {loading ? "—" : filteredSubmissions.length}
              </span>{" "}
              of {loading ? "—" : submissions.length} submissions
            </p>
          </div>
        </div>
      </div>

      {/* Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Submission Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review intern daily task
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedSubmission(null);
                  setError("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-6">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                  <UserRound size={20} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    {selectedSubmission.intern?.name ||
                      selectedSubmission.intern?.fullName ||
                      "Unknown Intern"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {selectedSubmission.intern?.email || "No email"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-400">Assigned Task</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selectedSubmission.weeklyTask?.title || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Day / Week</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selectedSubmission.day} · {selectedSubmission.weeklyTask?.weekLabel || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Submitted On</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(selectedSubmission.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Current Status</p>
                  <span
                    className={`mt-1 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                      statusStyles[selectedSubmission.status] || ""
                    }`}
                  >
                    {selectedSubmission.status}
                  </span>
                </div>
              </div>

              {/* Submission Information */}
              <div className="space-y-4">
                {[
                  ["Work Completed", selectedSubmission.workCompleted],
                  ["Work In Progress", selectedSubmission.workInProgress],
                  ["Learning / Skills", selectedSubmission.learning],
                  ["Challenges", selectedSubmission.challenges],
                  ["Next Steps", selectedSubmission.nextSteps],
                ].map(([title, value]) => (
                  <div key={title} className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {title}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {value || "Not provided"}
                    </p>
                  </div>
                ))}
              </div>

              {/* Links / Evidence */}
              <div className="flex flex-wrap gap-3">
                {selectedSubmission.Code2Url && (
                  <a
                    href={selectedSubmission.Code2Url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Code2 size={16} />
                    Code2
                    <ExternalLink size={14} />
                  </a>
                )}

                {selectedSubmission.liveProjectUrl && (
                  <a
                    href={selectedSubmission.liveProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Globe size={16} />
                    Live Project
                    <ExternalLink size={14} />
                  </a>
                )}

                {selectedSubmission.evidence && (
                  <a
                    href={selectedSubmission.evidence}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <FileText size={16} />
                    Evidence
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>

              {/* Existing feedback */}
              {selectedSubmission.adminFeedback && (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <p className="text-sm font-semibold text-orange-800">
                    Previous Admin Feedback
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-orange-700">
                    {selectedSubmission.adminFeedback}
                  </p>
                  {selectedSubmission.reviewedAt && (
                    <p className="mt-2 text-xs text-orange-600">
                      Reviewed on {formatDate(selectedSubmission.reviewedAt)}
                    </p>
                  )}
                </div>
              )}

              {/* Review Feedback */}
              {selectedSubmission.status !== "Accepted" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Feedback to Intern
                    <span className="ml-1 font-normal text-slate-400">
                      (required for revision/rejection)
                    </span>
                  </label>

                  <textarea
                    rows={4}
                    value={feedback}
                    onChange={(e) => {
                      setFeedback(e.target.value);
                      setError("");
                    }}
                    placeholder="Write feedback or instructions for the intern..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              )}

              {/* Modal error */}
              {error && selectedSubmission && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}
            </div>

            {/* Modal Footer / Review Actions */}
            <div className="sticky bottom-0 flex flex-wrap justify-between gap-3 border-t border-slate-100 bg-white px-6 py-4">
              <button
                onClick={() => {
                  setSelectedSubmission(null);
                  setFeedback("");
                  setError("");
                }}
                disabled={reviewLoading}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              {selectedSubmission.status !== "Accepted" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleReview("Rejected")}
                    disabled={reviewLoading}
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    onClick={() => handleReview("Needs Revision")}
                    disabled={reviewLoading}
                    className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-100 disabled:opacity-50"
                  >
                    Needs Revision
                  </button>

                  <button
                    onClick={() => handleReview("Accepted")}
                    disabled={reviewLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {reviewLoading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    Accept
                  </button>
                </div>
              )}

              {selectedSubmission.status === "Accepted" && (
                <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 size={17} />
                  Already Accepted
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
