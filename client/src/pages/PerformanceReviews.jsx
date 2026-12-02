
import { useEffect, useState } from "react";
import {
  Star,
  ClipboardCheck,
  MessageSquare,
  Plus,
  LoaderCircle,
  X,
  UserRound,
  TrendingUp,
  Lightbulb,
} from "lucide-react";

const API = "http://localhost:5000/api/performance-reviews";

const criteria = [
  { key: "punctuality", label: "Punctuality" },
  { key: "taskCompletion", label: "Task Completion" },
  { key: "submissionQuality", label: "Submission Quality" },
  { key: "technicalQuality", label: "Technical Quality" },
  { key: "communication", label: "Communication" },
  { key: "consistency", label: "Consistency" },
];

const emptyScores = {
  punctuality: 3,
  taskCompletion: 3,
  submissionQuality: 3,
  technicalQuality: 3,
  communication: 3,
  consistency: 3,
};

export default function PerformanceReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    intern: "",
    reviewType: "Weekly",
    reviewPeriod: "",
    scores: { ...emptyScores },
    feedback: "",
    improvementSuggestions: "",
  });

  const token = localStorage.getItem("vimp_token");
  const user = JSON.parse(localStorage.getItem("vimp_user") || "{}");
  const isAdmin = user.role === "Admin";

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint = isAdmin ? "/all" : "/my";

      const res = await fetch(`${API}${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleScoreChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      scores: { ...prev.scores, [key]: Number(value) },
    }));
  };

  const average = (
    Object.values(form.scores).reduce((sum, score) => sum + score, 0) / 6
  ).toFixed(1);

  const getScore = (review) => {
    if (review.averageScore != null) {
      return Number(review.averageScore);
    }

    if (review.scores) {
      return (
        Object.values(review.scores).reduce(
          (sum, val) => sum + Number(val),
          0
        ) / 6
      );
    }

    return 0;
  };

  const overallAverage = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + getScore(review), 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API}/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create review");
      }

      setSuccess("Performance review created successfully!");

      setForm({
        intern: "",
        reviewType: "Weekly",
        reviewPeriod: "",
        scores: { ...emptyScores },
        feedback: "",
        improvementSuggestions: "",
      });

      setShowForm(false);
      fetchReviews();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-violet-600">
              {isAdmin ? "Admin Workspace" : "Intern Dashboard"}
            </p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {isAdmin ? "Performance & Evaluation" : "My Performance Reviews"}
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
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={18} /> Create Review
            </button>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && isAdmin && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Admin Statistics */}
        {isAdmin && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Total Reviews</p>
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
              </h2>
              <p className="text-xs text-slate-400">Out of 5.0</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Final Reviews</p>
                <MessageSquare className="text-blue-500" size={20} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {reviews.filter((review) => review.reviewType === "Final").length}
              </h2>
            </div>
          </div>
        )}

        {/* Intern Summary */}
        {!isAdmin && !loading && reviews.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">My Reviews</p>
                <ClipboardCheck className="text-violet-500" size={20} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {reviews.length}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Total evaluations received
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">My Average Score</p>
                <TrendingUp className="text-emerald-500" size={20} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {overallAverage}
                <span className="text-sm font-medium text-slate-400"> / 5</span>
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {Number(overallAverage) * 20}% overall performance
              </p>
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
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
              <LoaderCircle className="animate-spin text-violet-500" size={28} />
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-16 text-center">
              <ClipboardCheck className="mx-auto mb-3 text-slate-300" size={38} />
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

                return (
                  <div
                    key={review._id}
                    className="p-5 space-y-5"
                  >
                    {/* Review Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <UserRound size={20} />
                        </div>

                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {isAdmin
                              ? review.intern?.name || "Intern"
                              : review.reviewType + " Review"}
                          </h3>

                          {isAdmin && (
                            <p className="text-sm text-slate-500">
                              {review.intern?.email || ""}
                            </p>
                          )}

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
                            {" "}
                            / 5
                          </span>
                        </p>
                        <p className="text-sm text-slate-500">
                          {Math.round((score / 5) * 100)}% Score
                        </p>
                      </div>
                    </div>

                    {/* Score Criteria Breakdown */}
                    {review.scores && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">
                          Score Breakdown
                        </h4>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {criteria.map((criterion) => (
                            <div
                              key={criterion.key}
                              className="rounded-lg bg-white p-3 border border-slate-100"
                            >
                              <p className="text-xs text-slate-500">
                                {criterion.label}
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      size={13}
                                      className={
                                        star <= Number(review.scores[criterion.key])
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-slate-200"
                                      }
                                    />
                                  ))}
                                </div>
                                <span className="text-sm font-semibold text-slate-700">
                                  {review.scores[criterion.key] || 0}/5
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
                        <MessageSquare size={16} className="text-violet-500" />
                        <p className="text-sm font-semibold text-slate-700">
                          Feedback
                        </p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {review.feedback || "No feedback provided."}
                      </p>
                    </div>

                    {/* Improvement Suggestions */}
                    {review.improvementSuggestions && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <div className="flex items-center gap-2">
                          <Lightbulb size={16} className="text-amber-500" />
                          <p className="text-sm font-semibold text-slate-700">
                            Improvement Suggestions
                          </p>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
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

      {/* Create Review Modal (Admin Only) */}
      {isAdmin && showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Create Performance Review
                </h2>
                <p className="text-sm text-slate-500">
                  Score each criterion from 1 to 5
                </p>
              </div>

              <button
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

                <div>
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

              {/* Score Criteria */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">
                    Evaluation Criteria
                  </h3>
                  <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-sm font-bold text-violet-700">
                    Average: {average} / 5
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {criteria.map((criterion) => (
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
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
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
