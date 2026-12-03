
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  UserRound,
  Users,
  UserCheck,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AssignSupervisor = () => {
  const [interns, setInterns] = useState([]);
  const [search, setSearch] = useState("");
  const [supervisors, setSupervisors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchInterns = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/admin/interns`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data.interns || res.data.data || [];

      setInterns(data);

      const supervisorData = {};
      data.forEach((intern) => {
        supervisorData[intern._id] = intern.supervisor || "";
      });

      setSupervisors(supervisorData);
    } catch (error) {
      console.error("Error fetching interns:", error);
      setMessage(
        error.response?.data?.message || "Failed to load interns"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
  }, []);

  const handleAssign = async (id) => {
    const supervisor = supervisors[id]?.trim();

    if (!supervisor) {
      setMessage("Please enter supervisor name");
      return;
    }

    try {
      setSaving(id);
      setMessage("");

      await axios.patch(
        `${API}/admin/assign-supervisor/${id}`,
        { supervisor },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInterns((prev) =>
        prev.map((intern) =>
          intern._id === id
            ? { ...intern, supervisor }
            : intern
        )
      );

      setMessage("Supervisor assigned successfully!");
    } catch (error) {
      console.error("Assign supervisor error:", error);
      setMessage(
        error.response?.data?.message || "Failed to assign supervisor"
      );
    } finally {
      setSaving("");
    }
  };

  const filteredInterns = interns.filter((intern) =>
    `${intern.fullName} ${intern.email} ${intern.department || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-violet-600">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Assign Supervisor
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign or update supervisors for your interns.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Interns</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {interns.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserCheck size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Assigned Supervisors</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {interns.filter((intern) => intern.supervisor?.trim()).length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm text-violet-700">
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search intern by name, email or department..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 className="animate-spin" size={20} />
            Loading interns...
          </div>
        ) : filteredInterns.length === 0 ? (
          <div className="py-16 text-center">
            <UserRound className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-medium text-slate-700">No interns found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try another search term.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredInterns.map((intern) => (
              <div
                key={intern._id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                    <UserRound size={21} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-800">
                      {intern.fullName}
                    </h3>
                    <p className="truncate text-sm text-slate-500">
                      {intern.email}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {intern.department || "No Department"} ·{" "}
                      {intern.batch || "No Batch"}
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:min-w-[380px]">
                  <input
                    type="text"
                    value={supervisors[intern._id] || ""}
                    onChange={(e) =>
                      setSupervisors((prev) => ({
                        ...prev,
                        [intern._id]: e.target.value,
                      }))
                    }
                    placeholder="Enter supervisor name"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />

                  <button
                    onClick={() => handleAssign(intern._id)}
                    disabled={saving === intern._id}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                  >
                    {saving === intern._id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignSupervisor;
