
import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  X,
  Save,
  Layers,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("vimp_token")}`,
  });

  // Fetch departments
  const fetchDepartments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/departments`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load departments");
      }

      setDepartments(data.departments || []);
    } catch (err) {
      setError(err.message || "Unable to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    setFormData({ name: "", description: "" });
    setError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (department) => {
    setEditingId(department._id);
    setFormData({
      name: department.name || "",
      description: department.description || "",
    });
    setError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create or update department
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Please enter a department name.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/departments/${editingId}`
          : `${API_URL}/departments`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            name: formData.name.trim(),
            description: formData.description.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save department.");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ name: "", description: "" });

      setSuccessMessage(
        isEditing
          ? "Department updated successfully."
          : "Department created successfully."
      );

      await fetchDepartments();
    } catch (err) {
      setError(err.message || "Unable to save department.");
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate department
  const handleStatusToggle = async (department) => {
    const newStatus = !department.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${department.name}?`
    );

    if (!confirmed) return;

    setActionId(department._id);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `${API_URL}/departments/${department._id}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ isActive: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update department status.");
      }

      setSuccessMessage(
        `${department.name} ${
          newStatus ? "activated" : "deactivated"
        } successfully.`
      );

      await fetchDepartments();
    } catch (err) {
      setError(err.message || "Unable to update department status.");
    } finally {
      setActionId(null);
    }
  };

  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    return (
      department.name?.toLowerCase().includes(query) ||
      department.description?.toLowerCase().includes(query)
    );
  });

  const activeCount = departments.filter(
    (department) => department.isActive
  ).length;

  const inactiveCount = departments.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Department Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit and manage internship departments.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchDepartments}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
          >
            <Plus size={17} />
            Add Department
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} />
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Departments</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {departments.length}
          </h2>
          <Building2 className="mt-2 text-violet-600" size={22} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Departments</p>
          <h2 className="mt-2 text-3xl font-bold text-emerald-600">
            {activeCount}
          </h2>
          <CheckCircle className="mt-2 text-emerald-600" size={22} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Inactive Departments</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {inactiveCount}
          </h2>
          <Power className="mt-2 text-red-600" size={22} />
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                {editingId ? "Edit Department" : "Add New Department"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the department details below.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Department Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Web Development"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Enter department description..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : editingId ? "Update Department" : "Create Department"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>
      </div>

      {/* Department List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            All Departments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredDepartments.length} department(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-violet-500"
              size={28}
            />
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="py-16 text-center">
            <Layers className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-600">
              No departments found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add a department to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDepartments.map((department) => {
              const isProcessing = actionId === department._id;

              return (
                <div
                  key={department._id}
                  className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                      <Building2 size={22} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {department.name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {department.description || "No description added."}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          department.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {department.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditForm(department)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleStatusToggle(department)}
                      disabled={isProcessing}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-50 ${
                        department.isActive
                          ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                          : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {isProcessing ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <Power size={15} />
                      )}
                      {department.isActive ? "Deactivate" : "Activate"}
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
