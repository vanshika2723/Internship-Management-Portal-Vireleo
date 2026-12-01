
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Clock,
  LoaderCircle,
  AlertCircle,
  ChevronRight,
  Send,
  Code2,
  Globe,
  CheckCircle,
  X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const initialForm = {
  workCompleted: "",
  workInProgress: "",
  learning: "",
  challenges: "",
  nextSteps: "",
  Code2Url: "",
  liveProjectUrl: "",
  evidence: "",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedDay, setSelectedDay] = useState("");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchData = async () => {
    try {
      const [taskResponse, submissionResponse] = await Promise.all([
        fetch(`${API_URL}/weekly-tasks/my`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/task-submissions/my`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const taskData = await taskResponse.json();
      const submissionData = await submissionResponse.json();

      if (!taskResponse.ok) {
        throw new Error(taskData.message || "Failed to fetch tasks.");
      }

      if (!submissionResponse.ok) {
        throw new Error(
          submissionData.message || "Failed to fetch submissions."
        );
      }

      setTasks(taskData.tasks || []);
      setSubmissions(submissionData.submissions || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getSubmission = (taskId, day) => {
    return submissions.find(
      (item) =>
        item.weeklyTask?._id === taskId &&
        item.day === day
    );
  };

  const openSubmissionForm = (task, day) => {
    const existing = getSubmission(task._id, day);

    if (existing?.status === "Accepted") return;

    setSelectedTask(task);
    setSelectedDay(day);
    setSuccess("");
    setError("");

    setForm(
      existing
        ? {
            workCompleted: existing.workCompleted || "",
            workInProgress: existing.workInProgress || "",
            learning: existing.learning || "",
            challenges: existing.challenges || "",
            nextSteps: existing.nextSteps || "",
            Code2Url: existing.Code2Url || "",
            liveProjectUrl: existing.liveProjectUrl || "",
            evidence: existing.evidence || "",
          }
        : initialForm
    );
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedTask || !selectedDay) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/task-submissions/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          weeklyTaskId: selectedTask._id,
          day: selectedDay,
          ...form,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task submission failed.");
      }

      setSuccess(data.message || "Task submitted successfully.");

      await fetchData();

      setSelectedTask(null);
      setSelectedDay("");
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-emerald-50 text-emerald-700";
      case "Needs Revision":
        return "bg-amber-50 text-amber-700";
      case "Rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-blue-50 text-blue-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-violet-600">
            Intern Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            My Weekly Tasks
          </h1>

          <p className="mt-2 text-slate-500">
            Complete your daily tasks and submit your progress for review.
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {/* Summary */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  Assigned Weekly Tasks
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {tasks.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <CalendarDays size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  Submitted Daily Tasks
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {submissions.length}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-violet-600"
              size={32}
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && !selectedTask && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && tasks.length === 0 && !error && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <ClipboardList
              size={30}
              className="mx-auto mb-4 text-violet-500"
            />

            <h3 className="text-lg font-semibold text-slate-800">
              No tasks assigned yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Your weekly tasks will appear here once the Admin assigns them.
            </p>
          </div>
        )}

        {/* Weekly Task Cards */}
        {!loading && tasks.length > 0 && (
          <div className="space-y-6">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Task Header */}
                <div className="border-b border-slate-100 p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                        {task.weekLabel}
                      </span>

                      <h2 className="mt-3 text-xl font-bold text-slate-900">
                        {task.title}
                      </h2>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {task.description}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                      {task.status}
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      Start:{" "}
                      {new Date(task.startDate).toLocaleDateString("en-IN")}
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      End:{" "}
                      {new Date(task.endDate).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                </div>

                {/* Daily Tasks */}
                <div className="p-6">
                  <h3 className="mb-4 font-semibold text-slate-800">
                    Daily Plan
                  </h3>

                  <div className="space-y-3">
                    {weekdays.map((day) => {
                      const dayTasks = task.dailyTasks?.filter(
                        (item) => item.day === day
                      );

                      const submission = getSubmission(task._id, day);

                      return (
                        <div
                          key={day}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-semibold text-slate-800">
                              {day}
                            </h4>

                            {submission ? (
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                  submission.status
                                )}`}
                              >
                                {submission.status}
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs text-slate-600">
                                Not Submitted
                              </span>
                            )}
                          </div>

                          {dayTasks?.length > 0 ? (
                            <div className="space-y-3">
                              {dayTasks.map((dailyTask, index) => (
                                <div key={index} className="flex gap-3">
                                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-500" />

                                  <div>
                                    <p className="text-sm font-medium text-slate-700">
                                      {dailyTask.title}
                                    </p>

                                    {dailyTask.description && (
                                      <p className="mt-1 text-sm text-slate-500">
                                        {dailyTask.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))
                            }
                            </div>
                          ) : (
                            <p className="text-sm text-slate-400">
                              No tasks added for this day.
                            </p>
                          )}

                          {dayTasks?.length > 0 && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                              {submission?.adminFeedback && (
                                <p className="text-sm text-amber-700">
                                  Admin Feedback: {submission.adminFeedback}
                                </p>
                              )}

                              <button
                                type="button"
                                disabled={submission?.status === "Accepted"}
                                onClick={() => openSubmissionForm(task, day)}
                                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-emerald-600"
                              >
                                {submission?.status === "Accepted" ? (
                                  <>
                                    <CheckCircle size={16} />
                                    Accepted
                                  </>
                                ) : submission ? (
                                  <>
                                    <Send size={16} />
                                    Revise / Resubmit
                                  </>
                                ) : (
                                  <>
                                    <Send size={16} />
                                    Submit Task
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Submission Form */}
        {selectedTask && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-violet-600">
                  Daily Task Submission
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedDay} - {selectedTask.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Fill in your daily progress details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedTask(null);
                  setError("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Work Completed *
                </label>
                <textarea
                  name="workCompleted"
                  value={form.workCompleted}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Describe the work you completed today..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Work in Progress
                </label>
                <textarea
                  name="workInProgress"
                  value={form.workInProgress}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What are you currently working on?"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Learning / Skills *
                </label>
                <textarea
                  name="learning"
                  value={form.learning}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="What did you learn today?"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Challenges / Blockers
                </label>
                <textarea
                  name="challenges"
                  value={form.challenges}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Mention any challenges or write None."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Next Steps
                </label>
                <textarea
                  name="nextSteps"
                  value={form.nextSteps}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What will you work on next?"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Code2 size={17} />
                    Code2 Repository URL
                  </label>
                  <input
                    type="url"
                    name="Code2Url"
                    value={form.Code2Url}
                    onChange={handleChange}
                    placeholder="https://Code2.com/username/project"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Globe size={17} />
                    Live Project URL
                  </label>
                  <input
                    type="url"
                    name="liveProjectUrl"
                    value={form.liveProjectUrl}
                    onChange={handleChange}
                    placeholder="https://your-project.vercel.app"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Evidence / Screenshot Link
                </label>
                <input
                  type="url"
                  name="evidence"
                  value={form.evidence}
                  onChange={handleChange}
                  placeholder="Paste an accessible evidence link (optional)"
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
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Daily Task
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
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
