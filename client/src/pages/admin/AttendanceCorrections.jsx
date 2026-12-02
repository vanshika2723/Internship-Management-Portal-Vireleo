
import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  RefreshCw,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  Eye,
  CalendarDays,
  User,
  MessageSquare,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AttendanceCorrections() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminComment, setAdminComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // Fetch all correction requests
  const fetchRequests = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(
        `${API_URL}/attendance-corrections/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch correction requests."
        );
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load correction requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Helpers
  const formatTime = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  const statusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Rejected":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  // Open review modal
  const openReview = (request, status) => {
    setSelectedRequest(request);
    setReviewStatus(status);
    setAdminComment("");
    setReviewError("");
  };

  // Close review modal
  const closeReview = () => {
    if (reviewLoading) return;

    setSelectedRequest(null);
    setAdminComment("");
    setReviewStatus("");
    setReviewError("");
  };

  // Approve or reject request
  const handleReview = async (e, status) => {
    e.preventDefault();

    setReviewStatus(status);
    setReviewError("");

    if (status === "Rejected" && !adminComment.trim()) {
      setReviewError(
        "Comment is required when rejecting a request."
      );
      return;
    }

    if (!selectedRequest) return;

    setReviewLoading(true);

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(
        `${API_URL}/attendance-corrections/review/${selectedRequest._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            adminComment: adminComment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to review request."
        );
      }

      setSelectedRequest(null);
      setAdminComment("");
      setReviewStatus("");
      setReviewError("");

      await fetchRequests();
    } catch (err) {
      setReviewError(
        err.message || "Something went wrong."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // Search and status filters
  const filteredRequests = requests.filter((request) => {
    const intern = request.internId || {};
    const query = search.toLowerCase();

    const matchesSearch =
      (intern.name || "").toLowerCase().includes(query) ||
      (intern.email || "").toLowerCase().includes(query) ||
      (request.correctionType || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" ||
      request.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Stats
  const pendingCount = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "Approved"
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "Rejected"
  ).length;

  const stats = [
    {
      label: "Total Requests",
      value: requests.length,
      icon: ClipboardCheck,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Pending Review",
      value: pendingCount,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Corrections
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review intern attendance correction requests and take action.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search intern name, email or request type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          >
            <option value="All">All Requests</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Requests */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Correction Requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredRequests.length} request(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle
              size={28}
              className="animate-spin text-violet-500"
            />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <AlertCircle size={28} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchRequests}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
            >
              Retry
            </button>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardCheck
              size={36}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 font-medium text-slate-600">
              No correction requests found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Intern correction requests will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3 font-semibold">Intern</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Request Type</th>
                    <th className="px-5 py-3 font-semibold">Requested Times</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.map((request) => {
                    const intern = request.internId || {};

                    return (
                      <tr
                        key={request._id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-800">
                            {intern.name || "Unknown Intern"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {intern.email || "No email"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(request.attendanceDate)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700">
                            {request.correctionType}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          <div>
                            In: {formatTime(request.requestedClockIn)}
                          </div>
                          <div className="mt-1">
                            Out: {formatTime(request.requestedClockOut)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle(
                              request.status
                            )}`}
                          >
                            {request.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              openReview(
                                request,
                                request.status === "Pending"
                                  ? "Approved"
                                  : request.status
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 lg:hidden">
              {filteredRequests.map((request) => {
                const intern = request.internId || {};

                return (
                  <div
                    key={request._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {intern.name || "Unknown Intern"}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {intern.email || "No email"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">
                          Request Type
                        </p>
                        <p className="mt-1 font-medium text-violet-700">
                          {request.correctionType}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Date</p>
                        <p className="mt-1 text-slate-700">
                          {formatDate(request.attendanceDate)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg bg-slate-50 p-3">
                          <p className="text-xs text-slate-400">
                            Requested In
                          </p>
                          <p className="mt-1 font-medium text-slate-700">
                            {formatTime(request.requestedClockIn)}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3">
                          <p className="text-xs text-slate-400">
                            Requested Out
                          </p>
                          <p className="mt-1 font-medium text-slate-700">
                            {formatTime(request.requestedClockOut)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        openReview(
                          request,
                          request.status === "Pending"
                            ? "Approved"
                            : request.status
                        )
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={15} />
                      View Request
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Correction Request Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review the intern's requested attendance changes.
                </p>
              </div>

              <button
                onClick={closeReview}
                disabled={reviewLoading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <XCircle size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Intern Details */}
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <User size={18} />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      {selectedRequest.internId?.name || "Unknown Intern"}
                    </p>
                    <p className="text-sm text-slate-500">
                      {selectedRequest.internId?.email || "No email"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                  <CalendarDays size={16} />
                  {formatDate(selectedRequest.attendanceDate)}
                </div>
              </div>

              {/* Request Type & Status */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-lg bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700">
                  {selectedRequest.correctionType}
                </span>

                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyle(
                    selectedRequest.status
                  )}`}
                >
                  {selectedRequest.status}
                </span>
              </div>

              {/* Time Comparison */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Attendance Time Comparison
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Original Time */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Original Time
                    </p>

                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Clock In
                        </p>
                        <p className="mt-1 font-semibold text-slate-700">
                          {formatTime(selectedRequest.originalClockIn)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Clock Out
                        </p>
                        <p className="mt-1 font-semibold text-slate-700">
                          {formatTime(selectedRequest.originalClockOut)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Requested Time */}
                  <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-violet-500">
                      Requested Time
                    </p>

                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Clock In
                        </p>
                        <p className="mt-1 font-semibold text-violet-700">
                          {formatTime(selectedRequest.requestedClockIn)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Clock Out
                        </p>
                        <p className="mt-1 font-semibold text-violet-700">
                          {formatTime(selectedRequest.requestedClockOut)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Intern Reason */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <MessageSquare size={16} />
                  Intern's Reason
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedRequest.reason || "No reason provided."}
                </p>
              </div>

              {/* Existing Admin Comment */}
              {selectedRequest.adminComment && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-2 text-sm font-semibold text-slate-700">
                    Admin Comment
                  </p>

                  <p className="text-sm text-slate-600">
                    {selectedRequest.adminComment}
                  </p>
                </div>
              )}

              {/* Review Form - only Pending requests */}
              {selectedRequest.status === "Pending" ? (
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="space-y-4"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Admin Comment{" "}
                      {reviewStatus === "Rejected" && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>

                    <textarea
                      value={adminComment}
                      onChange={(e) => {
                        setAdminComment(e.target.value);
                        setReviewError("");
                      }}
                      rows={3}
                      placeholder={
                        reviewStatus === "Rejected"
                          ? "Explain why this request is rejected (required)..."
                          : "Add a comment for the intern (optional)..."
                      }
                      className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                    />
                  </div>

                  {/* Review Error */}
                  {reviewError && (
                    <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                      />
                      <p>{reviewError}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeReview}
                      disabled={reviewLoading}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    {/* Reject */}
                    <button
                      type="button"
                      onClick={(e) => handleReview(e, "Rejected")}
                      disabled={reviewLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {reviewLoading && reviewStatus === "Rejected" ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}
                      Reject Request
                    </button>

                    {/* Approve */}
                    <button
                      type="button"
                      onClick={(e) => handleReview(e, "Approved")}
                      disabled={reviewLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {reviewLoading && reviewStatus === "Approved" ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Approve Request
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  This request has already been reviewed. No further action is available.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
