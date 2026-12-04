
import { useEffect, useState } from "react";
import {
  Star,
  ClipboardCheck,
  MessageSquare,
  Plus,
  LoaderCircle,
  X,
  UserRound,
  Lightbulb,
  BarChart3,
  Users,
  Building2,
  RefreshCw,
} from "lucide-react";

const API = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/performance-reviews`;

const criteria = [
  { key: "punctuality", label: "Punctuality", automatic: true },
  { key: "taskCompletion", label: "Task Completion", automatic: true },
  { key: "submissionQuality", label: "Submission Quality", automatic: true },
  { key: "technicalQuality", label: "Technical Quality", automatic: false },
  { key: "communication", label: "Communication", automatic: false },
  { key: "consistency", label: "Consistency", automatic: true },
];

const emptyScores = {
  technicalQuality: 3,
  communication: 3,
};

const emptyForm = {
  intern: "",
  reviewType: "Weekly",
  reviewPeriod: "",
  startDate: "",
  endDate: "",
  scores: { ...emptyScores },
  feedback: "",
  improvementSuggestions: "",
};

export default function PerformanceReviews() {
  const [reviews, setReviews] = useState([]);
  const [analytics, setAnalytics] = useState({
    departmentAnalytics: [],
    batchAnalytics: [],
  });

  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({ ...emptyForm });

  const token = localStorage.getItem("vimp_token");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("vimp_user") || "{}");
  } catch {
    user = {};
  }

  const isAdmin = user.role === "Admin";

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint = isAdmin ? "/all" : "/my";

      const res = await fetch(`${API}${endpoint}`, {
        headers,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load reviews");
      }

      setReviews(
        Array.isArray(data) ? data : data.reviews || data.data || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!isAdmin) return;

    try {
      setAnalyticsLoading(true);

      const res = await fetch(`${API}/analytics`, {
        headers,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load analytics");
      }

      setAnalytics({
        departmentAnalytics: data.departmentAnalytics || [],
        batchAnalytics: data.batchAnalytics || [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const refreshData = async () => {
    await Promise.all([fetchReviews(), fetchAnalytics()]);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleScoreChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [key]: Number(value),
      },
    }));
  };

  const manualAverage = (
    Object.values(form.scores).reduce((sum, score) => sum + score, 0) / 2
  ).toFixed(1);

  const getScore = (review) => {
    if (review.weightedScore != null) {
      return Number(review.weightedScore);
    }

    if (review.averageScore != null) {
      return Number(review.averageScore);
    }

    if (review.scores) {
      const values = Object.values(review.scores).map(Number);

      return values.length
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : 0;
    }

    return 0;
  };

  const overallAverage = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + getScore(review), 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const overallPercentage = reviews.length
    ? (
        reviews.reduce(
          (sum, review) =>
            sum +
            Number(
              review.percentage != null
                ? review.percentage
                : (getScore(review) / 5) * 100
            ),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (
        form.reviewType === "Weekly" &&
        (!form.startDate || !form.endDate)
      ) {
        throw new Error(
          "Please select the start date and end date for the weekly review."
        );
      }

      if (Boolean(form.startDate) !== Boolean(form.endDate)) {
        throw new Error("Please select both start date and end date.");
      }

      if (
        form.startDate &&
        new Date(form.startDate) > new Date(form.endDate)
      ) {
        throw new Error("Start date cannot be after end date.");
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (
        form.endDate &&
        new Date(`${form.endDate}T00:00:00`) > today
      ) {
        throw new Error("You cannot create a review for a future date.");
      }

      const payload = {
        ...form,
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
      };

      const res = await fetch(`${API}/create`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create review");
      }

      setSuccess("Performance review created successfully!");
      setForm({ ...emptyForm });
      setShowForm(false);

      await refreshData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatPercentage = (value) =>
    `${Number(value || 0).toFixed(1)}%`;

  const renderAnalyticsList = (items, emptyMessage) => {
    if (analyticsLoading) {
      return (
        <div className="flex justify-center py-8">
          <LoaderCircle
            className="animate-spin text-violet-500"
            size={25}
          />
        </div>
      );
    }

    if (!items.length) {
      return (
        <p className="py-8 text-center text-sm text-slate-500">
          {emptyMessage}
        </p>
      );
    }

    return (
      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={`${item._id || "unknown"}-${index}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {item._id || "Not specified"}
                </p>
                <p className="text-xs text-slate-500">
                  {item.totalReviews || 0} reviews
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">
                  {formatPercentage(item.averagePercentage)}
                </p>
                <p className="text-xs text-slate-500">
                  {Number(item.averageScore || 0).toFixed(1)} / 5
                </p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, Number(item.averagePercentage || 0))
                  )}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 md:px-5 lg:px-6">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-violet-600">
              {isAdmin ? "Admin Workspace" : "Intern Dashboard"}
            </p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {isAdmin
                ? "Performance & Evaluation"
                : "My Performance Reviews"}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? "Evaluate interns, review progress and provide constructive feedback."
                : "Track your progress, review your scores and improve your performance."}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setError("");
                setSuccess("");
                setForm({ ...emptyForm, scores: { ...emptyScores } });
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={18} />
              Create Review
            </button>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            isAdmin ? "sm:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {isAdmin ? "Total Reviews" : "My Reviews"}
              </p>
              <ClipboardCheck className="text-violet-500" size={20} />
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {reviews.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Average Score</p>
              <Star className="text-amber-500" size={20} />
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {overallAverage}
              <span className="text-sm font-medium text-slate-400"> / 5</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {overallPercentage}% overall performance
            </p>
          </div>

          {isAdmin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Final Reviews</p>
                <MessageSquare className="text-blue-500" size={20} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {
                  reviews.filter(
                    (review) => review.reviewType === "Final"
                  ).length
                }
              </h2>
            </div>
          )}
        </div>

        {/* Admin Analytics */}
        {isAdmin && (
          <section className="w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Performance Analytics
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Compare performance across departments and batches.
                </p>
              </div>

              <button
                onClick={fetchAnalytics}
                disabled={analyticsLoading}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={analyticsLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="grid w-full gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Department-wise Analytics
                    </h3>
                    <p className="text-xs text-slate-500">
                      Average performance by department
                    </p>
                  </div>
                </div>

                {renderAnalyticsList(
                  analytics.departmentAnalytics,
                  "No department analytics available yet."
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <Users size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Batch-wise Analytics
                    </h3>
                    <p className="text-xs text-slate-500">
                      Average performance by batch
                    </p>
                  </div>
                </div>

                {renderAnalyticsList(
                  analytics.batchAnalytics,
                  "No batch analytics available yet."
                )}
              </div>
            </div>
          </section>
        )}

        {/* Reviews List */}
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              {isAdmin ? "Recent Evaluations" : "My Evaluations"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? "Intern performance records and reviewer feedback"
                : "Your performance records and reviewer feedback"}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle
                className="animate-spin text-violet-500"
                size={28}
              />
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-16 text-center">
              <ClipboardCheck
                className="mx-auto mb-3 text-slate-300"
                size={38}
              />
              <h3 className="font-semibold text-slate-700">
                {isAdmin ? "No reviews yet" : "No performance reviews yet"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {isAdmin
                  ? "Create your first intern performance evaluation."
                  : "Your mentor has not submitted a performance review yet."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {reviews.map((review) => {
                const score = getScore(review);
                const percentage =
                  review.percentage != null
                    ? Number(review.percentage)
                    : (score / 5) * 100;

                return (
                  <div key={review._id} className="space-y-5 p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <UserRound size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="break-words font-semibold text-slate-900">
                            {isAdmin
                              ? review.intern?.fullName ||
                                review.intern?.name ||
                                "Intern"
                              : `${review.reviewType} Review`}
                          </h3>

                          {isAdmin && (
                            <p className="break-all text-sm text-slate-500">
                              {review.intern?.email || ""}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-slate-500">
                            {review.intern?.department ||
                              review.department ||
                              ""}
                            {review.intern?.batch || review.batch
                              ? ` • ${review.intern?.batch || review.batch}`
                              : ""}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
                              {review.reviewType}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                              {review.reviewPeriod}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-2xl font-bold text-slate-900">
                          {score.toFixed(1)}
                          <span className="text-sm font-medium text-slate-400">
                            {" "}/ 5
                          </span>
                        </p>
                        <p className="text-sm text-slate-500">
                          {formatPercentage(percentage)} Score
                        </p>
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    {review.performanceMetrics && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <BarChart3 size={16} className="text-violet-500" />
                          Performance Metrics
                        </h4>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {[
                            {
                              label: "Attendance",
                              value:
                                review.performanceMetrics?.attendance
                                  ?.attendancePercentage,
                            },
                            {
                              label: "Task Completion",
                              value:
                                review.performanceMetrics?.tasks
                                  ?.completionPercentage,
                            },
                            {
                              label: "Daily Reports",
                              value:
                                review.performanceMetrics?.dailyReports
                                  ?.submissionPercentage,
                            },
                            {
                              label: "Weekly Progress",
                              value:
                                review.performanceMetrics?.weeklyProgress
                                  ?.weeklyProgressPercentage,
                            },
                          ].map((metric) => (
                            <div
                              key={metric.label}
                              className="rounded-lg border border-slate-100 bg-white p-3"
                            >
                              <p className="text-xs text-slate-500">
                                {metric.label}
                              </p>
                              <p className="mt-1 text-lg font-bold text-slate-900">
                                {metric.value == null
                                  ? "—"
                                  : formatPercentage(metric.value)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Score Breakdown */}
                    {review.scores && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">
                          Score Breakdown
                        </h4>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {criteria.map((criterion) => (
                            <div
                              key={criterion.key}
                              className="rounded-lg border border-slate-100 bg-white p-3"
                            >
                              <p className="text-xs text-slate-500">
                                {criterion.label}
                                {criterion.automatic && (
                                  <span className="ml-1 text-violet-500">
                                    (Auto)
                                  </span>
                                )}
                              </p>

                              <div className="mt-1 flex items-center gap-2">
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      size={13}
                                      className={
                                        star <=
                                        Number(review.scores[criterion.key])
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-slate-200"
                                      }
                                    />
                                  ))}
                                </div>
                                <span className="text-sm font-semibold text-slate-700">
                                  {Number(
                                    review.scores[criterion.key] || 0
                                  ).toFixed(1)}
                                  /5
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Feedback */}
                    <div className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center gap-2">
                        <MessageSquare
                          size={16}
                          className="text-violet-500"
                        />
                        <p className="text-sm font-semibold text-slate-700">
                          Feedback
                        </p>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {review.feedback || "No feedback provided."}
                      </p>
                    </div>

                    {review.improvementSuggestions && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <div className="flex items-center gap-2">
                          <Lightbulb
                            size={16}
                            className="text-amber-500"
                          />
                          <p className="text-sm font-semibold text-slate-700">
                            Improvement Suggestions
                          </p>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                          {review.improvementSuggestions}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create Review Modal */}
      {isAdmin && showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Create Performance Review
                </h2>
                <p className="text-sm text-slate-500">
                  Automatic metrics + manual quality evaluation
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitReview} className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Intern ID
                  </label>
                  <input
                    required
                    value={form.intern}
                    onChange={(e) =>
                      setForm({ ...form, intern: e.target.value })
                    }
                    placeholder="Paste intern's User ID"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Review Type
                  </label>
                  <select
                    value={form.reviewType}
                    onChange={(e) =>
                      setForm({ ...form, reviewType: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                  >
                    <option>Weekly</option>
                    <option>Monthly</option>
                    <option>Final</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Review Period
                  </label>
                  <input
                    required
                    value={form.reviewPeriod}
                    onChange={(e) =>
                      setForm({ ...form, reviewPeriod: e.target.value })
                    }
                    placeholder="e.g. Week 1 / November 2026"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">
                  Performance Period
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Select both dates for a weekly review. The end date cannot be
                  in the future.
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm({ ...form, startDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={form.endDate}
                      min={form.startDate || undefined}
                      onChange={(e) =>
                        setForm({ ...form, endDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>

              {/* Automatic Criteria */}
              <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <h3 className="font-semibold text-slate-900">
                  Automatically Calculated Criteria
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  These scores are calculated from attendance, task submissions,
                  daily reports and weekly progress.
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {criteria
                    .filter((item) => item.automatic)
                    .map((item) => (
                      <div
                        key={item.key}
                        className="rounded-lg border border-violet-100 bg-white px-3 py-2.5 text-sm text-slate-700"
                      >
                        <span className="font-medium">{item.label}</span>
                        <span className="float-right text-xs text-violet-600">
                          Auto
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Manual Criteria */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Manual Evaluation
                    </h3>
                    <p className="text-xs text-slate-500">
                      Rate technical quality and communication from 1 to 5.
                    </p>
                  </div>

                  <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-sm font-bold text-violet-700">
                    Average: {manualAverage} / 5
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {criteria
                    .filter((item) => !item.automatic)
                    .map((criterion) => (
                      <div
                        key={criterion.key}
                        className="rounded-xl border border-slate-200 p-3"
                      >
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {criterion.label}
                        </label>

                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() =>
                                handleScoreChange(criterion.key, num)
                              }
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition ${
                                form.scores[criterion.key] === num
                                  ? "bg-violet-600 text-white"
                                  : "bg-slate-100 text-slate-600 hover:bg-violet-100"
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Feedback */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Feedback
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.feedback}
                  onChange={(e) =>
                    setForm({ ...form, feedback: e.target.value })
                  }
                  placeholder="Write performance feedback..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Improvement Suggestions
                </label>
                <textarea
                  rows={2}
                  value={form.improvementSuggestions}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      improvementSuggestions: e.target.value,
                    })
                  }
                  placeholder="Areas to improve (optional)..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {saving ? "Saving..." : "Save Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
