
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Layers,
  Plus,
  Search,
  Pencil,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  Power,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("vimp_token")}`,
});

const initialForm = {
  name: "",
  startDate: "",
  endDate: "",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BatchManagement() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchBatches = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/batches`, {
        headers: getHeaders(),
      });

      setBatches(response.data.batches || []);
    } catch (error) {
      console.error("Error fetching batches:", error);
      alert(error.response?.data?.message || "Failed to fetch batches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const openAddModal = () => {
    setEditingBatch(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (batch) => {
    setEditingBatch(batch);

    setForm({
      name: batch.name || "",
      startDate: batch.startDate
        ? new Date(batch.startDate).toISOString().slice(0, 10)
        : "",
      endDate: batch.endDate
        ? new Date(batch.endDate).toISOString().slice(0, 10)
        : "",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.startDate || !form.endDate) {
      alert("Please fill all fields");
      return;
    }

    if (form.endDate <= form.startDate) {
      alert("End date must be after start date");
      return;
    }

    try {
      setSaving(true);

      if (editingBatch) {
        await axios.put(
          `${API_URL}/batches/${editingBatch._id}`,
          form,
          { headers: getHeaders() }
        );

        alert("Batch updated successfully");
      } else {
        await axios.post(`${API_URL}/batches`, form, {
          headers: getHeaders(),
        });

        alert("Batch created successfully");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingBatch(null);
      fetchBatches();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (batch) => {
    const newStatus =
      batch.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this batch?`
    );

    if (!confirmed) return;

    try {
      await axios.patch(
        `${API_URL}/batches/${batch._id}/status`,
        { status: newStatus },
        { headers: getHeaders() }
      );

      fetchBatches();
    } catch (error) {
      alert(error.response?.data?.message || "Status update failed");
    }
  };

  const filteredBatches = batches.filter((batch) =>
    batch.name?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = batches.filter(
    (batch) => batch.status === "Active"
  ).length;

  const inactiveCount = batches.filter(
    (batch) => batch.status === "Inactive"
  ).length;

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="w-full space-y-5">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-violet-600 mb-1">
              <Layers size={20} />
              <span className="text-sm font-semibold">
                Administration
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Batch Management
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Create and manage internship batches.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl font-medium transition"
          >
            <Plus size={18} />
            Add New Batch
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Batches</p>
                <h2 className="text-2xl font-bold text-slate-800 mt-2">
                  {batches.length}
                </h2>
              </div>
              <div className="p-3 rounded-xl bg-violet-50 text-violet-600">
                <Layers size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Batches</p>
                <h2 className="text-2xl font-bold text-green-600 mt-2">
                  {activeCount}
                </h2>
              </div>
              <div className="p-3 rounded-xl bg-green-50 text-green-600">
                <CheckCircle2 size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Inactive Batches</p>
                <h2 className="text-2xl font-bold text-red-500 mt-2">
                  {inactiveCount}
                </h2>
              </div>
              <div className="p-3 rounded-xl bg-red-50 text-red-500">
                <XCircle size={22} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Refresh */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search batches..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <button
            onClick={fetchBatches}
            className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Batch Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">
              All Batches
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your internship batch records.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="animate-spin text-violet-600" size={28} />
            </div>
          ) : filteredBatches.length === 0 ? (
            <div className="text-center py-16">
              <Layers size={38} className="mx-auto text-slate-300 mb-3" />
              <h3 className="font-semibold text-slate-700">
                No batches found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Create your first internship batch.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-4">Batch Name</th>
                    <th className="px-5 py-4">Start Date</th>
                    <th className="px-5 py-4">End Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredBatches.map((batch) => (
                    <tr
                      key={batch._id}
                      className="hover:bg-slate-50 transition"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-violet-50 text-violet-600 rounded-lg">
                            <Layers size={18} />
                          </div>
                          <span className="font-medium text-slate-800">
                            {batch.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(batch.startDate)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(batch.endDate)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            batch.status === "Active"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {batch.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(batch)}
                            title="Edit Batch"
                            className="p-2 rounded-lg text-violet-600 hover:bg-violet-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => toggleStatus(batch)}
                            title={
                              batch.status === "Active"
                                ? "Deactivate Batch"
                                : "Activate Batch"
                            }
                            className={`p-2 rounded-lg ${
                              batch.status === "Active"
                                ? "text-red-500 hover:bg-red-50"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                          >
                            <Power size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">

            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingBatch ? "Edit Batch" : "Create New Batch"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Enter batch details below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Batch Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Example: December 2026 Batch"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {editingBatch ? "Update Batch" : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
