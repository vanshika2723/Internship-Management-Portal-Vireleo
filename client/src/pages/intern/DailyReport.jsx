import { useEffect, useState } from "react";
import {
  FileText,
  CalendarDays,
  CheckCircle2,
  Clock,
  Send,
  Loader2,
  AlertCircle,
  Code2,
  ExternalLink,
  ClipboardList,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function DailyReport() {
  const [form, setForm] = useState({
    workCompleted: "",
    tasksWorked: "",
    challenges: "",
    tomorrowPlan: "",
    projectLink: "",
    commitLink: "",
  });

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("vimp_token");

  const today = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const fetchReports = async () => {
    try {
      const response = await fetch(`${API_URL}/daily-reports/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setReports(data.reports || []);
      }
    } catch (err) {
      console.error("Fetch reports error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/daily-reports/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Report submission failed.");
      }

      setMessage(data.message || "Daily report submitted successfully!");

      setForm({
        workCompleted: "",
        tasksWorked: "",
        challenges: "",
        tomorrowPlan: "",
        projectLink: "",
        commitLink: "",
      });

      await fetchReports();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const statusStyle = (status) => {
    const styles = {
      Pending: "bg-amber-50 text-amber-700 border-amber-200",
      Reviewed: "bg-blue-50 text-blue-700 border-blue-200",
      Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      "Needs Revision": "bg-rose-50 text-rose-700 border-rose-200",
    };

    return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-violet-600">Intern Workspace</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Daily Progress Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Record your daily work, learning and progress.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <CalendarDays size={17} className="text-violet-500" />
          {today}
        </div>
      </div>

      {/* Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <FileText size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Submit Today's Report</h2>
            <p className="text-xs text-slate-500">
              Fields marked * are required.
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelClass}>Work Completed Today *</label>
            <textarea
              name="workCompleted"
              value={form.workCompleted}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Describe the work you completed today..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Tasks Worked On *</label>
            <textarea
              name="tasksWorked"
              value={form.tasksWorked}
              onChange={handleChange}
              required
              rows={3}
              placeholder="List the tasks or features you worked on..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Challenges Faced</label>
            <textarea
              name="challenges"
              value={form.challenges}
              onChange={handleChange}
              rows={3}
              placeholder="Any problems or blockers? Write None if there weren't any."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Tomorrow's Plan *</label>
            <textarea
              name="tomorrowPlan"
              value={form.tomorrowPlan}
              onChange={handleChange}
              required
              rows={3}
              placeholder="What do you plan to work on tomorrow?"
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                <span className="flex items-center gap-2">
                  <ExternalLink size={15} />
                  Live Project Link
                </span>
              </label>
              <input
                type="url"
                name="projectLink"
                value={form.projectLink}
                onChange={handleChange}
                placeholder="https://your-project.vercel.app"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <span className="flex items-center gap-2">
                 <Code2 size={15} />
                  GitHub Commit Link
                </span>
              </label>
              <input
                type="url"
                name="commitLink"
                value={form.commitLink}
                onChange={handleChange}
                placeholder="https://github.com/.../commit/..."
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={17} />
                Submit Daily Report
              </>
            )}
          </button>
        </form>
      </div>

      {/* History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Report History</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your previously submitted daily reports.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600">
            {reports.length} Reports
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 size={24} className="animate-spin text-violet-500" />
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <ClipboardList className="mx-auto mb-3 text-slate-400" size={30} />
            <p className="font-medium text-slate-600">No reports submitted yet</p>
            <p className="mt-1 text-sm text-slate-400">
              Your submitted reports will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report._id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-violet-200"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <CalendarDays size={16} className="text-violet-500" />
                    {report.dateKey}
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                      report.status
                    )}`}
                  >
                    {report.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="mb-1 font-semibold text-slate-600">
                      Work Completed
                    </p>
                    <p className="whitespace-pre-wrap text-slate-500">
                      {report.workCompleted}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 font-semibold text-slate-600">
                      Tasks Worked On
                    </p>
                    <p className="whitespace-pre-wrap text-slate-500">
                      {report.tasksWorked}
                    </p>
                  </div>

                  {report.challenges && (
                    <div>
                      <p className="mb-1 font-semibold text-slate-600">
                        Challenges
                      </p>
                      <p className="whitespace-pre-wrap text-slate-500">
                        {report.challenges}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="mb-1 font-semibold text-slate-600">
                      Tomorrow's Plan
                    </p>
                    <p className="whitespace-pre-wrap text-slate-500">
                      {report.tomorrowPlan}
                    </p>
                  </div>
                </div>

                {(report.projectLink || report.commitLink) && (
                  <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3">
                    {report.projectLink && (
                      <a
                        href={report.projectLink}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:underline"
                      >
                        <ExternalLink size={14} />
                        Live Project
                      </a>
                    )}

                    {report.commitLink && (
                      <a
                        href={report.commitLink}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:underline"
                      >
                        <Code2 size={14} />
                        GitHub Commit
                      </a>
                    )}
                  </div>
                )}

                {report.adminFeedback && (
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <p className="mb-1 text-xs font-bold text-blue-700">
                      Admin Feedback
                    </p>
                    <p className="text-sm text-blue-600">{report.adminFeedback}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}