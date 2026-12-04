
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ClipboardList,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock3,
  UserRound,
  FileText,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    limit: 10,
  });

  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("vimp_token");

      const response = await axios.get(`${API_URL}/audit-logs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page,
          limit: 10,
          action,
          entityType,
        },
      });

      setLogs(response.data.logs || []);
      setPagination(
        response.data.pagination || {
          total: 0,
          totalPages: 0,
          limit: 10,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch audit logs."
      );
    } finally {
      setLoading(false);
    }
  }, [page, action, entityType]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleActionChange = (value) => {
    setAction(value);
    setPage(1);
  };

  const handleEntityChange = (value) => {
    setEntityType(value);
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatActor = (actor) => {
    if (!actor) return "Unknown User";
    if (typeof actor === "string") return actor;

    return actor.fullName || actor.name || actor.email || "Admin";
  };

  const formatJson = (value) => {
    if (value === null || value === undefined) return "No data available";

    return JSON.stringify(value, null, 2);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
              <ClipboardList size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Audit Logs
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Track administrative actions and changes across the portal.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60 transition"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Audit Records</p>
              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {pagination.total}
              </h2>
            </div>
            <ClipboardList className="text-orange-500" size={30} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Current Page</p>
              <h2 className="text-3xl font-bold text-slate-800 mt-2">
                {page} / {pagination.totalPages || 1}
              </h2>
            </div>
            <FileText className="text-orange-500" size={30} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Search size={19} className="text-slate-500" />
          <h2 className="font-semibold text-slate-800">Filter Audit Logs</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Search Action
            </label>
            <input
              type="text"
              value={action}
              onChange={(e) => handleActionChange(e.target.value)}
              placeholder="e.g. UPDATE_SETTINGS"
              className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Entity Type
            </label>
            <select
              value={entityType}
              onChange={(e) => handleEntityChange(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="">All Entity Types</option>
              <option value="Settings">Settings</option>
              <option value="Attendance">Attendance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <AlertCircle size={20} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Logs */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">
            Activity History
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Review recorded changes and administrative activity.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            <RefreshCw className="animate-spin mx-auto mb-3" size={28} />
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList
              size={42}
              className="mx-auto text-slate-300 mb-3"
            />
            <h3 className="font-semibold text-slate-700">
              No Audit Records Found
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Recorded administrative activities will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div key={log._id} className="p-5 hover:bg-slate-50">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-700">
                        {log.action}
                      </span>

                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700">
                        {log.entityType}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <UserRound size={16} />
                        {formatActor(log.actorId)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock3 size={16} />
                        {formatDate(log.createdAt)}
                      </span>
                    </div>

                    {log.reason && (
                      <p className="text-sm text-slate-600">
                        <span className="font-medium text-slate-700">
                          Reason:
                        </span>{" "}
                        {log.reason}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 break-all">
                      Record ID: {String(log.entityId || "N/A")}
                    </p>
                  </div>

                  <details className="lg:min-w-48">
                    <summary className="cursor-pointer text-sm font-medium text-orange-600 hover:text-orange-700">
                      View Change Details
                    </summary>

                    <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                          Before
                        </h4>
                        <pre className="bg-slate-900 text-slate-100 rounded-lg p-3 text-xs overflow-x-auto max-h-64">
                          {formatJson(log.before)}
                        </pre>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                          After
                        </h4>
                        <pre className="bg-slate-900 text-slate-100 rounded-lg p-3 text-xs overflow-x-auto max-h-64">
                          {formatJson(log.after)}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && logs.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-5 border-t border-slate-200">
            <p className="text-sm text-slate-500">
              Showing {logs.length} of {pagination.total} records
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="flex items-center gap-1 px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm text-slate-600">
                Page {page} of {pagination.totalPages || 1}
              </span>

              <button
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1)
                  )
                }
                disabled={page >= pagination.totalPages}
                className="flex items-center gap-1 px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:bg-slate-50"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
