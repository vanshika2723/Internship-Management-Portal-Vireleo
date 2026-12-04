
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  X,
  FileText,
  Video,
  Globe,
  Code,
  FolderOpen,
  RefreshCw,
  Eye,
  EyeOff,
  BookMarked,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const RESOURCE_CATEGORIES = [
  "Documentation",
  "Tutorials",
  "Coding Guidelines",
  "Project Setup",
  "Tools & Technologies",
  "Interview Preparation",
];

const RESOURCE_TYPES = [
  "Article",
  "Video",
  "Document",
  "Website",
  "Text",
];

const initialForm = {
  title: "",
  description: "",
  category: "Documentation",
  resourceType: "Website",
  url: "",
  content: "",
  isPublished: false,
};

const getToken = () => localStorage.getItem("vimp_token");

const getHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
});

const getTypeIcon = (type) => {
  switch (type) {
    case "Video":
      return Video;
    case "Document":
    case "Article":
      return FileText;
    case "Text":
      return BookMarked;
    default:
      return Globe;
  }
};

export default function LearningResources() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState(RESOURCE_CATEGORIES);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Fetch all resources
  const fetchResources = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/learning-resources`,
        { headers: getHeaders() }
      );

      setResources(response.data.resources || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load learning resources."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/learning-resources/categories`,
        { headers: getHeaders() }
      );

      if (response.data.categories?.length) {
        setCategories(response.data.categories);
      }
    } catch (err) {
      console.error("Category loading failed:", err);
    }
  };

  useEffect(() => {
    fetchResources();
    fetchCategories();
  }, []);

  // Search and filter
  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        resource.title?.toLowerCase().includes(searchText) ||
        resource.description?.toLowerCase().includes(searchText) ||
        resource.category?.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "All" ||
        resource.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Published" && resource.isPublished) ||
        (statusFilter === "Draft" && !resource.isPublished);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [resources, search, categoryFilter, statusFilter]);

  const publishedCount = resources.filter(
    (item) => item.isPublished
  ).length;

  const draftCount = resources.length - publishedCount;

  // Open add modal
  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (resource) => {
    setEditingId(resource._id);

    setForm({
      title: resource.title || "",
      description: resource.description || "",
      category: resource.category || "Documentation",
      resourceType: resource.resourceType || "Website",
      url: resource.url || "",
      content: resource.content || "",
      isPublished: Boolean(resource.isPublished),
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add or update resource
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Please enter resource title and description.");
      return;
    }

    if (form.resourceType !== "Text" && !form.url.trim()) {
      setError("Please enter the resource URL.");
      return;
    }

    if (form.url.trim()) {
      try {
        const parsedUrl = new URL(form.url.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          setError("Only HTTP and HTTPS links are allowed.");
          return;
        }
      } catch {
        setError("Please enter a valid URL.");
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        url: form.url.trim(),
        content: form.content.trim(),
      };

      if (editingId) {
        await axios.patch(
          `${API_URL}/learning-resources/${editingId}`,
          payload,
          { headers: getHeaders() }
        );

        setSuccess("Learning resource updated successfully.");
      } else {
        await axios.post(
          `${API_URL}/learning-resources`,
          payload,
          { headers: getHeaders() }
        );

        setSuccess("Learning resource added successfully.");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchResources();

      setSuccess(
        editingId
          ? "Learning resource updated successfully."
          : "Learning resource added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Publish / Unpublish
  const togglePublish = async (resource) => {
    const action = resource.isPublished ? "unpublish" : "publish";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${resource.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.patch(
        `${API_URL}/learning-resources/${resource._id}`,
        { isPublished: !resource.isPublished },
        { headers: getHeaders() }
      );

      setSuccess(
        `Resource ${resource.isPublished ? "unpublished" : "published"} successfully.`
      );

      await fetchResources();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update resource status."
      );
    }
  };

  // Delete resource
  const handleDelete = async (resource) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resource.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(
        `${API_URL}/learning-resources/${resource._id}`,
        { headers: getHeaders() }
      );

      setResources((previous) =>
        previous.filter((item) => item._id !== resource._id)
      );

      setSuccess("Learning resource deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete learning resource."
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <BookOpen size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Learning Resources
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Manage learning materials for your interns.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchResources}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium transition"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-sm transition"
          >
            <Plus size={19} />
            Add Resource
          </button>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700">
          <CheckCircle size={20} />
          <p className="text-sm font-medium">{success}</p>

          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm font-medium">{error}</p>

          <button
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Total Resources
              </p>
              <h2 className="text-3xl font-bold text-slate-900 mt-2">
                {resources.length}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <BookOpen size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Published Resources
              </p>
              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {publishedCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
              <Eye size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Draft Resources
              </p>
              <h2 className="text-3xl font-bold text-amber-600 mt-2">
                {draftCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <FolderOpen size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-white"
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-white"
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 mt-4">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredResources.length}
            </span>{" "}
            of {resources.length} resources
          </p>

          <button
            onClick={clearFilters}
            className="text-sm text-indigo-600 font-semibold hover:text-indigo-800"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Resource List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            All Learning Resources
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Add and manage educational materials.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2
              size={35}
              className="text-indigo-600 animate-spin"
            />
            <p className="text-slate-500 mt-4 text-sm">
              Loading learning resources...
            </p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-5 text-center">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <BookOpen size={30} />
            </div>

            <h3 className="text-lg font-semibold text-slate-800 mt-4">
              {resources.length === 0
                ? "No Resources Added Yet"
                : "No Matching Resources"}
            </h3>

            <p className="text-sm text-slate-500 mt-2 max-w-md">
              {resources.length === 0
                ? "Start building your learning library by adding your first resource."
                : "Try changing your search or filters to find resources."}
            </p>

            {resources.length === 0 ? (
              <button
                onClick={openAddModal}
                className="mt-5 px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
              >
                <span className="flex items-center gap-2">
                  <Plus size={18} />
                  Add First Resource
                </span>
              </button>
            ) : (
              <button
                onClick={clearFilters}
                className="mt-5 text-indigo-600 font-semibold"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {filteredResources.map((resource) => {
              const TypeIcon = getTypeIcon(resource.resourceType);

              return (
                <div
                  key={resource._id}
                  className="p-5 hover:bg-slate-50/70 transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">

                    <div className="w-12 h-12 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <TypeIcon size={23} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {resource.title}
                        </h3>

                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                            resource.isPublished
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {resource.isPublished
                            ? "Published"
                            : "Draft"}
                        </span>
                      </div>

                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {resource.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium">
                          {resource.category}
                        </span>

                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium">
                          {resource.resourceType}
                        </span>

                        <span className="text-xs text-slate-400">
                          {resource.createdAt
                            ? new Date(resource.createdAt).toLocaleDateString()
                            : ""}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">

                      {resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Open Resource"
                        >
                          <ExternalLink size={18} />
                        </a>
                      )}

                      <button
                        onClick={() => togglePublish(resource)}
                        className={`p-2.5 rounded-lg border transition ${
                          resource.isPublished
                            ? "border-green-200 text-green-600 hover:bg-green-50"
                            : "border-amber-200 text-amber-600 hover:bg-amber-50"
                        }`}
                        title={
                          resource.isPublished
                            ? "Unpublish"
                            : "Publish"
                        }
                      >
                        {resource.isPublished ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                      <button
                        onClick={() => openEditModal(resource)}
                        className="p-2.5 rounded-lg border border-slate-200 text-indigo-600 hover:bg-indigo-50 transition"
                        title="Edit Resource"
                      >
                        <Edit size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(resource)}
                        className="p-2.5 rounded-lg border border-slate-200 text-red-500 hover:bg-red-50 transition"
                        title="Delete Resource"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl">

            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Resource" : "Add Learning Resource"}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Provide learning material details.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">

              {/* Modal Error */}
              {error && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm flex items-center gap-2">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Resource Title *
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. React Official Documentation"
                  maxLength={150}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe what interns will learn from this resource..."
                  rows={3}
                  maxLength={2000}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Category *
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Resource Type *
                  </label>

                  <select
                    name="resourceType"
                    value={form.resourceType}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    {RESOURCE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {form.resourceType !== "Text" && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Resource URL *
                  </label>

                  <input
                    type="url"
                    name="url"
                    value={form.url}
                    onChange={handleChange}
                    placeholder="https://example.com/resource"
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Additional Content (Optional)
                </label>

                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Add extra instructions, notes or project setup steps..."
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 resize-y"
                />
              </div>

              {/* Publish Toggle */}
              <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={handleChange}
                  className="w-5 h-5 mt-0.5 accent-indigo-600"
                />

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Publish Resource
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    Published resources will be visible to interns.
                    Unpublished resources remain drafts.
                  </p>
                </div>
              </label>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-slate-100">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      {editingId ? "Update Resource" : "Add Resource"}
                    </>
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
