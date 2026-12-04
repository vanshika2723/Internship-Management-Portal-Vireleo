
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { applyLeave, getMyLeaves } from "../../services/leaveService";

export default function LeaveApplication() {
  const [form, setForm] = useState({
    leaveType: "Casual Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await getMyLeaves();

      setLeaves(
        Array.isArray(response.data)
          ? response.data
          : response.data?.leaves || []
      );
    } catch (error) {
      console.error("Failed to load leave requests", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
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

    if (new Date(form.endDate) < new Date(form.startDate)) {
      setMessageType("error");
      setMessage("End date cannot be before start date.");
      return;
    }

    try {
      setSubmitting(true);

      await applyLeave(form);

      setMessageType("success");
      setMessage("Leave request submitted successfully!");

      setForm({
        leaveType: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: "",
      });

      await fetchLeaves();
    } catch (error) {
      setMessageType("error");
      setMessage(
        error.response?.data?.message ||
          "Failed to submit leave request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "Approved") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (status === "Rejected") {
      return "bg-red-50 text-red-700 border-red-200";
    }

    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 md:px-5 lg:px-6">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div>
          <p className="mb-2 text-sm font-medium text-violet-600">
            Intern Workspace
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Leave Management
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Apply for leave and track the status of your requests.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <FileText size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Requests
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {leaves.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Approved Leaves
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {leaves.filter((leave) => leave.status === "Approved").length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                <Clock size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Pending Requests
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {leaves.filter((leave) => leave.status === "Pending").length}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Application Form */}
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Apply for Leave
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Fill in the details to submit your leave request.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* Leave Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Leave Type
                </label>

                <select
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Personal Leave">Personal Leave</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className={inputClass}
                />
              </div>

              {/* End Date */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  min={form.startDate || new Date().toISOString().split("T")[0]}
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Reason for Leave
              </label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                required
                rows={4}
                placeholder="Explain why you need leave..."
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Message */}
            {message && (
              <div
                className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
                  messageType === "error"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {messageType === "error" ? (
                  <AlertCircle size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}

                {message}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Leave Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Leave History */}
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  My Leave Requests
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  View your leave application history and approval status.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-violet-50 px-3 py-1.5 text-sm font-semibold text-violet-700">
              {leaves.length} Requests
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
              <LoaderCircle size={20} className="animate-spin" />
              Loading leave requests...
            </div>
          ) : leaves.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarDays
                size={42}
                className="mx-auto mb-3 text-slate-300"
              />

              <h3 className="font-semibold text-slate-700">
                No Leave Requests Yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your leave applications will appear here after submission.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {leaves.map((leave) => (
                <div
                  key={leave._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-violet-200 sm:flex-row sm:items-start sm:p-5"
                >
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-semibold text-slate-900">
                        {leave.leaveType}
                      </h3>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          leave.status
                        )}`}
                      >
                        {leave.status === "Approved" ? (
                          <CheckCircle2 size={14} />
                        ) : leave.status === "Rejected" ? (
                          <XCircle size={14} />
                        ) : (
                          <Clock size={14} />
                        )}

                        {leave.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={16} className="text-violet-500" />

                      <span>
                        {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                      </span>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Reason
                      </p>

                      <p className="break-words text-sm leading-6 text-slate-600">
                        {leave.reason}
                      </p>
                    </div>

                    {leave.adminComment && (
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="mb-1 text-xs font-semibold text-slate-500">
                          Admin Comment
                        </p>

                        <p className="text-sm text-slate-600">
                          {leave.adminComment}
                        </p>
                      </div>
                    )}

                    {leave.status === "Approved" &&
                      leave.weeklyRequirementExemption && (
                        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                          <CheckCircle2 size={17} />
                          Weekly Requirement Exemption Approved
                        </div>
                      )}
                  </div>

                  <div className="shrink-0 text-xs text-slate-400 sm:text-right">
                    {leave.createdAt && (
                      <p>
                        Applied on {formatDate(leave.createdAt)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
