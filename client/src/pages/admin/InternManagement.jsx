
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
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function InternManagement() {
  const [interns, setInterns] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInterns = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(`${API_URL}/admin/interns`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch interns");
      }

      setInterns(data.interns || []);
    } catch (err) {
      setError(err.message || "Unable to load interns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
  }, []);

  const filteredInterns = interns.filter((intern) => {
    const query = search.toLowerCase();

    return (
      intern.name?.toLowerCase().includes(query) ||
      intern.email?.toLowerCase().includes(query)
    );
  });

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Intern Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage registered interns.
          </p>
        </div>

        <button
          onClick={fetchInterns}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Interns</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {interns.length}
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
                {interns.filter((i) => i.status === "Active").length}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserRound size={22} />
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

      {/* Intern List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Registered Interns</h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredInterns.length} intern(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="animate-spin text-violet-500" size={28} />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <AlertCircle className="text-red-500" size={28} />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchInterns}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
            >
              Retry
            </button>
          </div>
        ) : filteredInterns.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-600">
              No interns found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your search.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredInterns.map((intern) => (
              <div
                key={intern._id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Intern Info */}
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
                    {getInitials(intern.name)}
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {intern.name || "Unnamed Intern"}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <Mail size={14} />
                      {intern.email || "No email available"}
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-6">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays size={15} />
                    <span>
                      Joined{" "}
                      {intern.createdAt
                        ? new Date(intern.createdAt).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      intern.status === "Active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {intern.status || "Registered"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
