
import { useEffect, useState } from "react";
import {
  FileText,
  CalendarDays,
  CheckCircle2,
  Send,
  Loader2,
  AlertCircle,
  Code2,
  ExternalLink,
  ClipboardList,
  Pencil,
  X,
  History,
  MessageSquare,
  Paperclip,
  Upload,
  Download,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EMPTY_FORM = {
  workCompleted: "",
  tasksWorked: "",
  challenges: "",
  tomorrowPlan: "",
  projectLink: "",
  commitLink: "",
};

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

export default function DailyReport() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [reports, setReports] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [editingReportId, setEditingReportId] = useState(null);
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

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch reports.");
      }

      setReports(data.reports || []);
    } catch (err) {
      console.error("Fetch reports error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);

    setError("");
    setMessage("");

    if (files.length > MAX_FILES) {
      setError("You can upload a maximum of 5 files.");
      e.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !ALLOWED_TYPES.includes(file.type)
    );

    if (invalidFile) {
      setError("Only JPG, JPEG, PNG and PDF files are allowed.");
      e.target.value = "";
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > MAX_FILE_SIZE
    );

    if (oversizedFile) {
      setError("Each file must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFiles(files);
  };

  const handleEdit = (report) => {
    setEditingReportId(report._id);
    setSelectedFiles([]);

    setForm({
      workCompleted: report.workCompleted || "",
      tasksWorked: report.tasksWorked || "",
      challenges: report.challenges || "",
      tomorrowPlan: report.tomorrowPlan || "",
      projectLink: report.projectLink || "",
      commitLink: report.commitLink || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelEdit = () => {
    setEditingReportId(null);
    setForm(EMPTY_FORM);
    setSelectedFiles([]);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (editingReportId) {
        formData.append("reportId", editingReportId);
      }

      selectedFiles.forEach((file) => {
        formData.append("evidence", file);
      });

      const response = await fetch(`${API_URL}/daily-reports/submit`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Report submission failed.");
      }

      setMessage(data.message || "Daily report submitted successfully!");
      setForm(EMPTY_FORM);
      setSelectedFiles([]);
      setEditingReportId(null);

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
      Submitted: "bg-blue-50 text-blue-700 border-blue-200",
      Reviewed: "bg-blue-50 text-blue-700 border-blue-200",
      Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Rejected: "bg-rose-50 text-rose-700 border-rose-200",
      "Needs Revision": "bg-orange-50 text-orange-700 border-orange-200",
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
          <p className="text-sm font-medium text-violet-600">
            Intern Workspace
          </p>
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
            {editingReportId ? <Pencil size={22} /> : <FileText size={22} />}
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              {editingReportId ? "Revise Daily Report" : "Submit Today's Report"}
            </h2>
            <p className="text-xs text-slate-500">
              {editingReportId
                ? "Update your report according to Admin feedback."
                : "Fields marked * are required."}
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
              placeholder="Any problems or blockers?"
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

          {/* Evidence Upload */}
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-2">
                <Paperclip size={16} />
                Upload File / Evidence
              </span>
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-200 bg-violet-50/50 px-4 py-7 text-center transition hover:border-violet-400 hover:bg-violet-50">
              <Upload size={25} className="mb-2 text-violet-600" />

              <span className="text-sm font-semibold text-slate-700">
                Click to upload evidence
              </span>

              <span className="mt-1 text-xs text-slate-500">
                JPG, JPEG, PNG or PDF · Maximum 5 files · 5 MB each
              </span>

              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {selectedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText size={17} className="shrink-0 text-violet-500" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFiles((prev) =>
                          prev.filter((_, i) => i !== index)
                        )
                      }
                      className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                      aria-label="Remove file"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={17} />
                  {editingReportId ? "Resubmit Report" : "Submit Daily Report"}
                </>
              )}
            </button>

            {editingReportId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X size={17} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Report History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Report History</h2>
            <p className="mt-1 text-sm text-slate-500">
              View your submissions, feedback and previous versions.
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
            <p className="font-medium text-slate-600">
              No reports submitted yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Your submitted reports will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report._id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <CalendarDays size={16} className="text-violet-500" />
                    {report.dateKey}
                    <span className="text-xs font-medium text-slate-400">
                      Version {report.version || 1}
                    </span>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                      report.status
                    )}`}
                  >
                    {report.status}
                  </span>
                </div>

                {report.status === "Needs Revision" && (
                  <div className="mb-4 rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <div className="mb-2 flex items-center gap-2 font-bold text-orange-800">
                      <AlertCircle size={17} />
                      Revision Requested
                    </div>

                    <p className="text-sm text-orange-700">
                      {report.adminFeedback || "Please revise your report."}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleEdit(report)}
                      className="mt-3 flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                      <Pencil size={15} />
                      Edit & Resubmit
                    </button>
                  </div>
                )}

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

                {/* Uploaded Evidence */}
                {report.evidence?.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                      <Paperclip size={16} />
                      Uploaded Evidence
                    </p>

                    <div className="space-y-2">
                      {report.evidence.map((file, index) => (
                        <a
                          key={`${report._id}-evidence-${index}`}
                          href={file.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-sm transition hover:border-violet-300 hover:bg-violet-50"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileText
                              size={17}
                              className="shrink-0 text-violet-500"
                            />
                            <span className="truncate font-medium text-slate-700">
                              {file.fileName}
                            </span>
                          </span>
                          <Download
                            size={16}
                            className="shrink-0 text-violet-600"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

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

                {report.adminFeedback && report.status !== "Needs Revision" && (
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <p className="mb-1 flex items-center gap-2 text-xs font-bold text-blue-700">
                      <MessageSquare size={14} />
                      Latest Admin Feedback
                    </p>
                    <p className="text-sm text-blue-600">
                      {report.adminFeedback}
                    </p>
                  </div>
                )}

                {/* Previous Versions */}
                {report.previousVersions?.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                      <History size={16} />
                      Previous Versions
                    </p>

                    <div className="space-y-3">
                      {report.previousVersions.map((version, index) => (
                        <div
                          key={`${report._id}-version-${version.version || index}`}
                          className="rounded-lg bg-slate-50 p-3"
                        >
                          <p className="mb-2 text-xs font-bold text-slate-600">
                            Version {version.version || index + 1}
                          </p>
                          <p className="whitespace-pre-wrap text-sm text-slate-500">
                            {version.workCompleted}
                          </p>
                          <p className="mt-2 text-xs text-slate-400">
                            Tasks: {version.tasksWorked}
                          </p>

                          {version.evidence?.length > 0 && (
                            <div className="mt-3 space-y-2">
                              {version.evidence.map((file, fileIndex) => (
                                <a
                                  key={`old-${index}-${fileIndex}`}
                                  href={file.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center gap-2 text-xs font-medium text-violet-600 hover:underline"
                                >
                                  <Paperclip size={13} />
                                  {file.fileName}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Review History */}
                {report.reviewHistory?.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                      <History size={16} />
                      Admin Review History
                    </p>

                    <div className="space-y-3">
                      {report.reviewHistory.map((review, index) => (
                        <div
                          key={`${report._id}-review-${index}`}
                          className="rounded-lg border border-slate-100 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle(
                                review.status
                              )}`}
                            >
                              {review.status}
                            </span>

                            <span className="text-xs text-slate-400">
                              Version {review.versionReviewed || 1}
                            </span>
                          </div>

                          {review.feedback && (
                            <p className="mt-2 text-sm text-slate-600">
                              {review.feedback}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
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
