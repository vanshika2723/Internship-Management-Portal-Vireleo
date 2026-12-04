
import { useEffect, useState } from "react";
import {
  Megaphone,
  Send,
  Users,
  Search,
  CalendarDays,
  Clock,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  X,
  Bell,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const initialForm = {
  title: "",
  body: "",
  audience: "All",
  targetBatch: "",
  targetDepartment: "",
  selectedUsers: [],
  publishAt: "",
  expiresAt: "",
};

export default function Announcements() {
  const [form, setForm] = useState(initialForm);
  const [interns, setInterns] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("vimp_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [internResponse, announcementResponse] = await Promise.all([
        fetch(`${API_URL}/admin/interns`, { headers }),
        fetch(`${API_URL}/announcements`, { headers }),
      ]);

      const internData = await internResponse.json();
      const announcementData = await announcementResponse.json();

      if (!internResponse.ok) {
        throw new Error(internData.message || "Failed to load interns");
      }

      if (!announcementResponse.ok) {
        throw new Error(
          announcementData.message || "Failed to load announcements"
        );
      }

      setInterns(internData.interns || []);
      setAnnouncements(announcementData.announcements || []);
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateForm = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleIntern = (internId) => {
    setForm((prev) => ({
      ...prev,
      selectedUsers: prev.selectedUsers.includes(internId)
        ? prev.selectedUsers.filter((id) => id !== internId)
        : [...prev.selectedUsers, internId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.body.trim()) {
      setError("Please enter announcement title and message.");
      return;
    }

    if (form.audience === "Batch" && !form.targetBatch.trim()) {
      setError("Please enter the target batch name.");
      return;
    }

    if (
      form.audience === "Department" &&
      !form.targetDepartment.trim()
    ) {
      setError("Please enter the target department name.");
      return;
    }

    if (
      form.audience === "Selected" &&
      form.selectedUsers.length === 0
    ) {
      setError("Please select at least one intern.");
      return;
    }

    if (form.publishAt && form.expiresAt) {
      if (new Date(form.expiresAt) <= new Date(form.publishAt)) {
        setError("Expiry date must be after the publish date.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience,
        targetBatch:
          form.audience === "Batch" ? form.targetBatch.trim() : "",
        targetDepartment:
          form.audience === "Department"
            ? form.targetDepartment.trim()
            : "",
        selectedUsers:
          form.audience === "Selected" ? form.selectedUsers : [],
        publishAt: form.publishAt
          ? new Date(form.publishAt).toISOString()
          : new Date().toISOString(),
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : null,
      };

      const response = await fetch(`${API_URL}/announcements`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to publish announcement");
      }

      setSuccess(data.message || "Announcement created successfully.");
      setForm(initialForm);
      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to create announcement.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredInterns = interns.filter((intern) => {
    const query = search.toLowerCase();

    return (
      intern.fullName?.toLowerCase().includes(query) ||
      intern.email?.toLowerCase().includes(query)
    );
  });

  const getAudienceLabel = (announcement) => {
    if (announcement.audience === "Batch") {
      return `Batch: ${announcement.targetBatch}`;
    }

    if (announcement.audience === "Department") {
      return `Department: ${announcement.targetDepartment}`;
    }

    if (announcement.audience === "Selected") {
      return `${announcement.selectedUsers?.length || 0} Selected Interns`;
    }

    return "All Interns";
  };

  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
              <Megaphone size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Announcements
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Create and manage announcements for interns.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={fetchData}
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
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} />
          <span className="flex-1">{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Create Announcement */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="rounded-lg bg-violet-50 p-2.5 text-violet-600">
            <Send size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Create Announcement
            </h2>
            <p className="text-sm text-slate-500">
              Write a message and select its audience.
            </p>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Announcement Title *
          </label>

          <input
            type="text"
            value={form.title}
            onChange={(e) => updateForm("title", e.target.value)}
            placeholder="Enter announcement title"
            maxLength={120}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        {/* Message */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Announcement Message *
          </label>

          <textarea
            value={form.body}
            onChange={(e) => updateForm("body", e.target.value)}
            placeholder="Write your announcement message..."
            rows={5}
            required
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        {/* Audience */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Audience *
          </label>

          <select
            value={form.audience}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                audience: e.target.value,
                targetBatch: "",
                targetDepartment: "",
                selectedUsers: [],
              }));
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          >
            <option value="All">All Interns</option>
            <option value="Batch">Specific Batch</option>
            <option value="Department">Specific Department</option>
            <option value="Selected">Selected Interns</option>
          </select>
        </div>

        {/* Batch */}
        {form.audience === "Batch" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Batch Name *
            </label>

            <input
              type="text"
              value={form.targetBatch}
              onChange={(e) => updateForm("targetBatch", e.target.value)}
              placeholder="Enter exact batch name"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
            <p className="mt-1 text-xs text-slate-400">
              Enter the exact batch name registered in Batch Management.
            </p>
          </div>
        )}

        {/* Department */}
        {form.audience === "Department" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Department Name *
            </label>

            <input
              type="text"
              value={form.targetDepartment}
              onChange={(e) =>
                updateForm("targetDepartment", e.target.value)
              }
              placeholder="Enter exact department name"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
            <p className="mt-1 text-xs text-slate-400">
              Enter the exact department name registered in Department Management.
            </p>
          </div>
        )}

        {/* Selected Interns */}
        {form.audience === "Selected" && (
          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">
                  Select Interns
                </h3>
                <p className="text-xs text-slate-500">
                  {form.selectedUsers.length} intern(s) selected
                </p>
              </div>

              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                {interns.filter((i) => i.accountStatus === "Active").length} Active
              </span>
            </div>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search intern by name or email..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-violet-400"
              />
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto">
              {filteredInterns
                .filter((intern) => intern.accountStatus === "Active")
                .map((intern) => (
                  <label
                    key={intern._id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-100 p-3 hover:bg-violet-50"
                  >
                    <input
                      type="checkbox"
                      checked={form.selectedUsers.includes(intern._id)}
                      onChange={() => toggleIntern(intern._id)}
                      className="h-4 w-4 accent-violet-600"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {intern.fullName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {intern.email}
                      </p>
                    </div>
                  </label>
                ))}

              {filteredInterns.filter(
                (intern) => intern.accountStatus === "Active"
              ).length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No active interns found.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Scheduling */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <CalendarDays size={16} />
              Publish Date & Time
            </label>

            <input
              type="datetime-local"
              value={form.publishAt}
              onChange={(e) => updateForm("publishAt", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
            />
            <p className="mt-1 text-xs text-slate-400">
              Leave empty to publish immediately.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Clock size={16} />
              Expiry Date & Time
            </label>

            <input
              type="datetime-local"
              value={form.expiresAt}
              min={form.publishAt || undefined}
              onChange={(e) => updateForm("expiresAt", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
            />
            <p className="mt-1 text-xs text-slate-400">
              Optional. Leave empty for no expiry.
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setError("");
              setSuccess("");
            }}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Clear Form
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Send size={17} />
                Create Announcement
              </>
            )}
          </button>
        </div>
      </form>

      {/* Announcement History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800">
              <Bell size={18} className="text-violet-600" />
              Announcement History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {announcements.length} announcement(s) created
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle
              size={27}
              className="animate-spin text-violet-600"
            />
          </div>
        ) : announcements.length === 0 ? (
          <div className="py-14 text-center">
            <Megaphone
              size={36}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 font-medium text-slate-600">
              No announcements yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Your created announcements will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.map((announcement) => (
              <div
                key={announcement._id}
                className="space-y-3 p-5 hover:bg-slate-50"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {announcement.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {announcement.body}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      announcement.status === "Published"
                        ? "bg-emerald-50 text-emerald-700"
                        : announcement.status === "Scheduled"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {announcement.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 font-medium text-violet-700">
                    <Users size={13} />
                    {getAudienceLabel(announcement)}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={13} />
                    {formatDate(announcement.publishAt)}
                  </span>

                  {announcement.expiresAt && (
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} />
                      Expires: {formatDate(announcement.expiresAt)}
                    </span>
                  )}
                </div>

                {announcement.createdBy?.fullName && (
                  <p className="text-xs text-slate-400">
                    Created by {announcement.createdBy.fullName}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
