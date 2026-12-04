
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  BookOpen,
  Search,
  FileText,
  Video,
  Globe,
  Code,
  ExternalLink,
  FolderOpen,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
  BookMarked,
  CalendarDays,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEFAULT_CATEGORIES = [
  "Documentation",
  "Tutorials",
  "Coding Guidelines",
  "Project Setup",
  "Tools & Technologies",
  "Interview Preparation",
];

const getToken = () => localStorage.getItem("vimp_token");

const getHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
});

const getTypeIcon = (type) => {
  switch (type) {
    case "Video":
      return Video;
    case "Article":
    case "Document":
      return FileText;
    case "Text":
      return BookMarked;
    default:
      return Globe;
  }
};

export default function LearningResources() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [selectedResource, setSelectedResource] = useState(null);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError("");

      const [resourceResponse, categoryResponse] = await Promise.all([
        axios.get(`${API_URL}/learning-resources`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/learning-resources/categories`, {
          headers: getHeaders(),
        }),
      ]);

      setResources(resourceResponse.data.resources || []);

      if (categoryResponse.data.categories?.length) {
        setCategories(categoryResponse.data.categories);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load learning resources. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        resource.title?.toLowerCase().includes(query) ||
        resource.description?.toLowerCase().includes(query) ||
        resource.category?.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        resource.category === categoryFilter;

      const matchesType =
        typeFilter === "All" ||
        resource.resourceType === typeFilter;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [resources, search, categoryFilter, typeFilter]);

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setTypeFilter("All");
  };

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-6 md:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <BookOpen size={26} />
              </div>

              <span className="text-sm font-semibold text-indigo-100">
                INTERN LEARNING HUB
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold">
              Learning Resources
            </h1>

            <p className="text-indigo-100 mt-2 max-w-xl text-sm md:text-base">
              Explore documentation, tutorials, coding guidelines
              and project setup instructions to improve your skills.
            </p>
          </div>

          <div className="bg-white/15 rounded-2xl px-6 py-4 min-w-36">
            <p className="text-sm text-indigo-100">
              Available Resources
            </p>
            <p className="text-3xl font-bold mt-1">
              {resources.length}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4">

          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documentation, tutorials..."
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-3 border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-3 border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
          >
            <option value="All">All Types</option>
            <option value="Article">Article</option>
            <option value="Video">Video</option>
            <option value="Document">Document</option>
            <option value="Website">Website</option>
            <option value="Text">Text</option>
          </select>

          <button
            onClick={fetchResources}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 mt-4">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredResources.length}
            </span>{" "}
            resources
          </p>

          <button
            onClick={clearFilters}
            className="text-sm text-indigo-600 font-semibold hover:text-indigo-800"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} />
          <p className="text-sm flex-1">{error}</p>

          <button
            onClick={fetchResources}
            className="font-semibold text-sm underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-20 flex flex-col items-center">
          <Loader2
            size={36}
            className="text-indigo-600 animate-spin"
          />
          <p className="text-slate-500 mt-4 text-sm">
            Loading learning resources...
          </p>
        </div>
      ) : (
        <>
          {/* Empty State */}
          {filteredResources.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-16 px-5 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FolderOpen size={30} />
              </div>

              <h2 className="text-lg font-bold text-slate-800 mt-4">
                {resources.length === 0
                  ? "No Learning Resources Available"
                  : "No Matching Resources"}
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                {resources.length === 0
                  ? "Your admin has not published any learning resources yet."
                  : "Try changing your search or category filters."}
              </p>

              {resources.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="mt-5 text-indigo-600 font-semibold"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            /* Resource Cards */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

              {filteredResources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.resourceType);

                return (
                  <div
                    key={resource._id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition flex flex-col"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <TypeIcon size={24} />
                      </div>

                      <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-green-50 text-green-700">
                        Published
                      </span>
                    </div>

                    <div className="mt-5 flex-1">
                      <span className="text-xs font-semibold text-indigo-600">
                        {resource.category}
                      </span>

                      <h3 className="text-lg font-bold text-slate-900 mt-2">
                        {resource.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-2 leading-relaxed line-clamp-3">
                        {resource.description}
                      </p>

                      <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
                        <FileText size={15} />
                        {resource.resourceType}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-100">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <CalendarDays size={14} />
                        {resource.createdAt
                          ? new Date(resource.createdAt).toLocaleDateString()
                          : "Learning Material"}
                      </span>

                      {resource.url ? (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                        >
                          Open Resource
                          <ExternalLink size={15} />
                        </a>
                      ) : (
                        <button
                          onClick={() => setSelectedResource(resource)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                        >
                          View Details
                          <BookOpen size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            </div>
          )}
        </>
      )}

      {/* Text Resource Details Modal */}
      {selectedResource && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">

            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <BookMarked size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Resource Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedResource.category}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedResource(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900">
                {selectedResource.title}
              </h3>

              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {selectedResource.description}
              </p>

              {selectedResource.content && (
                <div className="mt-5 p-4 bg-slate-50 rounded-xl">
                  <h4 className="font-semibold text-slate-800 text-sm mb-2">
                    Instructions / Learning Content
                  </h4>

                  <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                    {selectedResource.content}
                  </p>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedResource(null)}
                className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
