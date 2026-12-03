
import { useEffect, useState } from "react";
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
} from "lucide-react";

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
          body: JSON.stringify({
            decision,
            feedback,
          }),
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

  const pendingCount = progressList.filter(
    (item) => item.status === "Pending Review"
  ).length;

  const countedCount = progressList.filter(
    (item) => item.isCounted
  ).length;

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
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-600">
              Admin Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              Weekly Progress Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review intern deliverables and approve completed weeks.
            </p>
          </div>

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

        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Submissions</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {progressList.length}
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
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={34}
              className="animate-spin text-violet-600"
            />
          </div>
        ) : progressList.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <ClipboardList
              size={34}
              className="mx-auto mb-4 text-violet-500"
            />
            <h3 className="text-lg font-semibold text-slate-800">
              No weekly submissions yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Intern weekly submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {progressList.map((item) => {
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
                Previous Submission {item.submissionHistory.length - index}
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
