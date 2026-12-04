
import { useEffect, useState } from "react";
import {
  getAllLeaves,
  reviewLeave,
} from "../../services/leaveService";

import {
  CalendarDays,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

export default function LeaveManagement() {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState("All");
  const [comments, setComments] = useState({});
  const [exemptions, setExemptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchLeaves = async () => {
    try {
      setLoading(true);

      const res = await getAllLeaves();

      setLeaves(
        Array.isArray(res.data)
          ? res.data
          : res.data.leaves || []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load leave applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleReview = async (id, status) => {
    const comment = comments[id]?.trim() || "";

    if (status === "Rejected" && !comment) {
      setError("Please add a comment before rejecting leave.");
      return;
    }

    try {
      setProcessing(id);
      setError("");
      setSuccess("");

      await reviewLeave(id, {
        status,
        adminComment: comment,
        weeklyRequirementExemption:
          status === "Approved"
            ? exemptions[id] === true
            : false,
      });

      setSuccess(
        `Leave application ${status.toLowerCase()} successfully.`
      );

      setComments((prev) => ({
        ...prev,
        [id]: "",
      }));

      setExemptions((prev) => ({
        ...prev,
        [id]: false,
      }));

      await fetchLeaves();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update leave application."
      );
    } finally {
      setProcessing("");
    }
  };

  const filteredLeaves =
    filter === "All"
      ? leaves
      : leaves.filter((leave) => leave.status === filter);

  const stats = {
    total: leaves.length,
    pending: leaves.filter(
      (leave) => leave.status === "Pending"
    ).length,
    approved: leaves.filter(
      (leave) => leave.status === "Approved"
    ).length,
    rejected: leaves.filter(
      (leave) => leave.status === "Rejected"
    ).length,
  };

  const getStatusStyle = (status) => {
    if (status === "Approved") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "Rejected") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Leave Management
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Review and manage intern leave applications.
          </p>
        </div>

        <button
          onClick={fetchLeaves}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Applications",
            value: stats.total,
            icon: CalendarDays,
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
          },
          {
            label: "Approved",
            value: stats.approved,
            icon: CheckCircle,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Rejected",
            value: stats.rejected,
            icon: XCircle,
            color: "bg-red-50 text-red-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>

                  <h2 className="text-2xl font-bold text-slate-900 mt-2">
                    {item.value}
                  </h2>
                </div>

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {["All", "Pending", "Approved", "Rejected"].map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                filter === status
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      {/* Leave Applications */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">
          Loading leave applications...
        </div>
      ) : filteredLeaves.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <CalendarDays
            className="mx-auto text-slate-300 mb-3"
            size={36}
          />

          <h3 className="font-semibold text-slate-800">
            No leave applications found
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Applications will appear here when interns submit them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredLeaves.map((leave) => (
            <div
              key={leave._id}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
            >
              {/* Intern & Status */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {leave.internId?.fullName ||
                      leave.internId?.name ||
                      "Intern"}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    {leave.internId?.email || ""}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                    leave.status
                  )}`}
                >
                  {leave.status}
                </span>
              </div>

              {/* Leave Details */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <p className="text-sm">
                  <span className="text-slate-500">
                    Leave type:{" "}
                  </span>

                  <span className="font-medium text-slate-800">
                    {leave.leaveType}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="text-slate-500">From: </span>

                  <span className="font-medium text-slate-800">
                    {formatDate(leave.startDate)}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="text-slate-500">To: </span>

                  <span className="font-medium text-slate-800">
                    {formatDate(leave.endDate)}
                  </span>
                </p>

                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-500 mb-1">
                    Reason
                  </p>

                  <p className="text-sm text-slate-700">
                    {leave.reason}
                  </p>
                </div>
              </div>

              {/* Admin Comment */}
              {leave.adminComment && (
                <div className="flex gap-2 bg-indigo-50 text-indigo-700 rounded-xl p-3 text-sm">
                  <MessageSquare
                    size={16}
                    className="shrink-0 mt-0.5"
                  />

                  <div>
                    <p className="font-medium">
                      Admin Comment
                    </p>

                    <p className="mt-1">
                      {leave.adminComment}
                    </p>
                  </div>
                </div>
              )}

              {/* Approved Weekly Exemption */}
              {leave.status === "Approved" &&
                leave.weeklyRequirementExemption && (
                  <div className="bg-emerald-50 text-emerald-700 rounded-xl p-3 text-sm font-medium">
                    ✓ Weekly Requirement Exemption Approved
                  </div>
                )}

              {/* Pending Actions */}
              {leave.status === "Pending" && (
                <div className="space-y-3">

                  {/* Weekly Requirement Exemption */}
                  <label className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exemptions[leave._id] || false}
                      onChange={(e) =>
                        setExemptions((prev) => ({
                          ...prev,
                          [leave._id]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-emerald-600"
                    />

                    <span className="text-sm font-medium text-emerald-800">
                      Exempt intern from weekly requirements for this leave
                    </span>
                  </label>

                  {/* Admin Comment */}
                  <textarea
                    rows={2}
                    value={comments[leave._id] || ""}
                    onChange={(e) =>
                      setComments((prev) => ({
                        ...prev,
                        [leave._id]: e.target.value,
                      }))
                    }
                    placeholder="Add review comment (required for rejection)..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      disabled={processing === leave._id}
                      onClick={() =>
                        handleReview(leave._id, "Approved")
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle size={17} />

                      {processing === leave._id
                        ? "Processing..."
                        : "Approve Leave"}
                    </button>

                    <button
                      disabled={processing === leave._id}
                      onClick={() =>
                        handleReview(leave._id, "Rejected")
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 rounded-xl text-sm font-medium hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject Leave
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
