
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  UserRound,
  Mail,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Save,
  CheckCircle,
  UserCheck,
  UserX,
  Clock3,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function InternManagement() {
  const [interns, setInterns] = useState([]);
  const [pendingInterns, setPendingInterns] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const formatDateForInput = (date) => {
    if (!date) return "";

    const d = new Date(date);

    if (Number.isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetch Active and Pending Interns
  const fetchInterns = async () => {
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("vimp_token");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [activeResponse, pendingResponse] = await Promise.all([
        fetch(`${API_URL}/admin/interns`, { headers }),
        fetch(`${API_URL}/admin/pending-interns`, { headers }),
      ]);

      const activeData = await activeResponse.json();
      const pendingData = await pendingResponse.json();

      if (!activeResponse.ok) {
        throw new Error(
          activeData.message || "Failed to fetch active interns"
        );
      }

      if (!pendingResponse.ok) {
        throw new Error(
          pendingData.message || "Failed to fetch pending interns"
        );
      }

      setInterns(activeData.interns || []);
      setPendingInterns(pendingData.interns || []);
    } catch (err) {
      setError(err.message || "Unable to load interns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
  }, []);

  // Approve or Reject Registration
  const handleRegistrationAction = async (internId, action) => {
    const isApprove = action === "approve";

    const confirmed = window.confirm(
      isApprove
        ? "Are you sure you want to approve this intern?"
        : "Are you sure you want to reject this registration?"
    );

    if (!confirmed) return;

    setActionId(internId);
    setError("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(
        `${API_URL}/admin/${action}-intern/${internId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${action} intern`
        );
      }

      setSuccessMessage(
        isApprove
          ? "Intern registration approved successfully."
          : "Intern registration rejected successfully."
      );

      await fetchInterns();
    } catch (err) {
      setError(err.message || "Unable to process registration.");
    } finally {
      setActionId(null);
    }
  };

  const handleStartDateChange = (internId, newDate) => {
    setInterns((prev) =>
      prev.map((intern) =>
        intern._id === internId
          ? { ...intern, editedStartDate: newDate }
          : intern
      )
    );
  };

  const saveStartDate = async (intern) => {
    const startDate = intern.editedStartDate;

    if (!startDate) {
      setError("Please select an internship start date.");
      return;
    }

    setSavingId(intern._id);
    setError("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(
        `${API_URL}/admin/update-start-date/${intern._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ startDate }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update start date");
      }

      setInterns((prev) =>
        prev.map((item) =>
          item._id === intern._id
            ? {
                ...item,
                startDate: data.intern.startDate,
                editedStartDate: formatDateForInput(data.intern.startDate),
              }
            : item
        )
      );

      setSuccessMessage(
        `Internship start date updated for ${intern.fullName || "intern"}.`
      );
    } catch (err) {
      setError(err.message || "Unable to update start date.");
    } finally {
      setSavingId(null);
    }
  };

  const matchesSearch = (intern) => {
    const query = search.toLowerCase();

    return (
      intern.fullName?.toLowerCase().includes(query) ||
      intern.email?.toLowerCase().includes(query)
    );
  };

  const filteredInterns = interns.filter(matchesSearch);
  const filteredPendingInterns = pendingInterns.filter(matchesSearch);

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // Reusable intern information
  const InternInfo = ({ intern }) => (
    <div className="flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
        {getInitials(intern.fullName)}
      </div>

      <div>
        <h3 className="font-semibold text-slate-800">
          {intern.fullName || "Unnamed Intern"}
        </h3>

        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <Mail size={14} />
          {intern.email || "No email available"}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Intern Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review registrations and manage internship details.
          </p>
        </div>

        <button
          onClick={fetchInterns}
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

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} className="shrink-0" />
          {successMessage}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Interns</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {interns.length + pendingInterns.length}
              </h2>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Users size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Active Interns</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {interns.length}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserRound size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending Approval</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {pendingInterns.length}
              </h2>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock3 size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search interns by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>
      </div>

      {/* Pending Registrations */}
      <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white">

        <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/60 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800">
              <Clock3 size={18} className="text-amber-600" />
              Pending Registrations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredPendingInterns.length} registration(s) waiting for approval
            </p>
          </div>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            {pendingInterns.length} Pending
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={26}
            />
          </div>
        ) : filteredPendingInterns.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle
              className="mx-auto text-emerald-400"
              size={34}
            />
            <p className="mt-3 font-medium text-slate-600">
              No pending registrations
            </p>
            <p className="mt-1 text-sm text-slate-400">
              All registration requests have been reviewed.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPendingInterns.map((intern) => (
              <div
                key={intern._id}
                className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-3">
                  <InternInfo intern={intern} />

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    Registered{" "}
                    {intern.createdAt
                      ? new Date(intern.createdAt).toLocaleDateString()
                      : "N/A"}

                    <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                      Pending Approval
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      handleRegistrationAction(intern._id, "approve")
                    }
                    disabled={actionId === intern._id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {actionId === intern._id ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <UserCheck size={16} />
                    )}
                    Approve
                  </button>

                  <button
                    onClick={() =>
                      handleRegistrationAction(intern._id, "reject")
                    }
                    disabled={actionId === intern._id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <UserX size={16} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Intern List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Active Interns
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredInterns.length} active intern(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={28}
            />
          </div>
        ) : filteredInterns.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-600">
              No active interns found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your search or approve a pending registration.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredInterns.map((intern) => {
              const currentDate =
                intern.editedStartDate !== undefined
                  ? intern.editedStartDate
                  : formatDateForInput(intern.startDate);

              return (
                <div
                  key={intern._id}
                  className="flex flex-col gap-5 px-5 py-5 transition hover:bg-slate-50"
                >
                  {/* Intern Info */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <InternInfo intern={intern} />

                    <div className="flex flex-wrap items-center gap-3 sm:gap-6">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <CalendarDays size={15} />
                        <span>
                          Registered{" "}
                          {intern.createdAt
                            ? new Date(intern.createdAt).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>

                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        Active
                      </span>
                    </div>
                  </div>

                  {/* Internship Start Date Editor */}
                  <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="w-full sm:max-w-xs">
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Internship Start Date
                      </label>

                      <input
                        type="date"
                        value={currentDate}
                        max={formatDateForInput(new Date())}
                        onChange={(e) =>
                          handleStartDateChange(intern._id, e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                      />

                      <p className="mt-1 text-xs text-slate-400">
                        {intern.startDate
                          ? `Saved date: ${formatDateForInput(intern.startDate)}`
                          : "No start date saved yet."}
                      </p>
                    </div>

                    <button
                      onClick={() => saveStartDate(intern)}
                      disabled={!currentDate || savingId === intern._id}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingId === intern._id ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Start Date
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
