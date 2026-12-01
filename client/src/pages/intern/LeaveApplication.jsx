import { useEffect, useState } from "react";
import {
  CalendarDays,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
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

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await getMyLeaves();
      setLeaves(response.data);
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
      setMessage("End date cannot be before start date.");
      return;
    }

    try {
      setSubmitting(true);

      await applyLeave(form);

      setMessage("Leave request submitted successfully!");

      setForm({
        leaveType: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: "",
      });

      fetchLeaves();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to submit leave request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "Approved")
      return "bg-green-100 text-green-700";
    if (status === "Rejected")
      return "bg-red-100 text-red-700";
    return "bg-amber-100 text-amber-700";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Header */}
        <div>
          <p className="text-sm font-medium text-violet-600 mb-2">
            Intern Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Leave Management
          </h1>

          <p className="text-slate-500 mt-2">
            Apply for leave and track the status of your requests.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <CalendarDays className="text-violet-600" size={21} />
            Apply for Leave
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {/* Leave Type */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Leave Type
                </label>

                <select
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Personal Leave">Personal Leave</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  min={form.startDate || undefined}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Reason for Leave
              </label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                required
                rows={4}
                placeholder="Explain why you need leave..."
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>

            {/* Message */}
            {message && (
              <div className="p-3 rounded-xl bg-violet-50 text-violet-700 text-sm">
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition disabled:opacity-60"
            >
              <Send size={17} />
              {submitting ? "Submitting..." : "Submit Leave Request"}
            </button>
          </form>
        </div>

        {/* Leave History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <FileText className="text-violet-600" size={21} />
            My Leave Requests
          </h2>

          {loading ? (
            <p className="text-slate-500 text-center py-8">
              Loading leave requests...
            </p>
          ) : leaves.length === 0 ? (
            <div className="text-center py-10">
              <CalendarDays
                size={40}
                className="mx-auto text-slate-300 mb-3"
              />
              <p className="text-slate-500">
                No leave requests yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {leaves.map((leave) => (
                <div
                  key={leave._id}
                  className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="space-y-2">
                    <h3 className="font-semibold text-slate-800">
                      {leave.leaveType}
                    </h3>

                    <p className="text-sm text-slate-500">
                      {new Date(leave.startDate).toLocaleDateString()} –{" "}
                      {new Date(leave.endDate).toLocaleDateString()}
                    </p>

                    <p className="text-sm text-slate-600">
                      {leave.reason}
                    </p>

                    {leave.adminComment && (
                      <p className="text-sm text-slate-500">
                        Admin Comment: {leave.adminComment}
                      </p>
                    )}
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 w-fit ${getStatusStyle(
                      leave.status
                    )}`}
                  >
                    {leave.status === "Approved" ? (
                      <CheckCircle2 size={15} />
                    ) : leave.status === "Rejected" ? (
                      <XCircle size={15} />
                    ) : (
                      <Clock size={15} />
                    )}
                    {leave.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}