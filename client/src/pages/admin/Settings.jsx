
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Settings as SettingsIcon,
  Clock,
  Bell,
  Palette,
  FileText,
  Save,
  Loader2,
  X,
  ShieldCheck,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  CalendarCheck,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const defaultSettings = {
  attendance: {
    reportingTime: "10:00",
    gracePeriodMinutes: 0,
    markLateAfterGracePeriod: true,
  },
  notificationTemplates: {
    welcome: "",
    lateAttendance: "",
    dailyReportReminder: "",
    weeklyProgressReminder: "",
    announcement: "",
  },
  branding: {
    portalName: "VIRELEO Internship Management Portal",
    logoUrl: "",
    primaryColor: "#7C3AED",
    supportEmail: "",
  },
  internshipPolicy: {
    policyTitle: "Internship Policy",
    policyContent: "",
    policyDocumentUrl: "",
  },
};

const initialHolidayForm = {
  title: "",
  date: "",
  description: "",
  type: "Company",
};

const getLocalDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDateInput = (date) => {
  if (!date) return "";

  return new Date(date).toISOString().slice(0, 10);
};

const formatDisplayDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const Settings = () => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [holidays, setHolidays] = useState([]);
  const [holidayLoading, setHolidayLoading] = useState(true);
  const [holidaySaving, setHolidaySaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [holidayForm, setHolidayForm] = useState(initialHolidayForm);
  const [editingHolidayId, setEditingHolidayId] = useState(null);

  const [holidayMessage, setHolidayMessage] = useState({
    type: "",
    text: "",
  });

  const token = localStorage.getItem("vimp_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const { data } = await axios.get(
        `${API_URL}/settings`,
        { headers }
      );

      if (data.settings) {
        setSettings({
          attendance: {
            ...defaultSettings.attendance,
            ...data.settings.attendance,
          },
          notificationTemplates: {
            ...defaultSettings.notificationTemplates,
            ...data.settings.notificationTemplates,
          },
          branding: {
            ...defaultSettings.branding,
            ...data.settings.branding,
          },
          internshipPolicy: {
            ...defaultSettings.internshipPolicy,
            ...data.settings.internshipPolicy,
          },
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to load settings.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchHolidays = async () => {
    try {
      setHolidayLoading(true);

      const { data } = await axios.get(
        `${API_URL}/holidays`,
        { headers }
      );

      setHolidays(data.holidays || []);
    } catch (error) {
      setHolidayMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to load holidays.",
      });
    } finally {
      setHolidayLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    fetchHolidays();
  }, []);

  const handleChange = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    if (
      !settings.attendance.reportingTime ||
      Number(settings.attendance.gracePeriodMinutes) < 0 ||
      !Number.isFinite(Number(settings.attendance.gracePeriodMinutes))
    ) {
      setMessage({
        type: "error",
        text: "Please enter valid attendance settings.",
      });
      return;
    }

    if (!settings.branding.portalName.trim()) {
      setMessage({
        type: "error",
        text: "Portal name is required.",
      });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        attendance: {
          ...settings.attendance,
          gracePeriodMinutes: Number(
            settings.attendance.gracePeriodMinutes
          ),
        },
        notificationTemplates: settings.notificationTemplates,
        branding: settings.branding,
        internshipPolicy: settings.internshipPolicy,
      };

      const { data } = await axios.put(
        `${API_URL}/settings`,
        payload,
        { headers }
      );

      if (data.settings) {
        setSettings({
          attendance: {
            ...defaultSettings.attendance,
            ...data.settings.attendance,
          },
          notificationTemplates: {
            ...defaultSettings.notificationTemplates,
            ...data.settings.notificationTemplates,
          },
          branding: {
            ...defaultSettings.branding,
            ...data.settings.branding,
          },
          internshipPolicy: {
            ...defaultSettings.internshipPolicy,
            ...data.settings.internshipPolicy,
          },
        });
      }

      setMessage({
        type: "success",
        text: data.message || "Settings updated successfully!",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to update settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleHolidayChange = (field, value) => {
    setHolidayForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetHolidayForm = () => {
    setHolidayForm(initialHolidayForm);
    setEditingHolidayId(null);
  };

  const handleHolidaySubmit = async (e) => {
    e.preventDefault();

    setHolidayMessage({
      type: "",
      text: "",
    });

    if (!holidayForm.title.trim() || !holidayForm.date) {
      setHolidayMessage({
        type: "error",
        text: "Holiday title and date are required.",
      });
      return;
    }

    try {
      setHolidaySaving(true);

      const payload = {
        title: holidayForm.title.trim(),
        date: holidayForm.date,
        description: holidayForm.description.trim(),
        type: holidayForm.type,
      };

      let response;

      if (editingHolidayId) {
        response = await axios.put(
          `${API_URL}/holidays/${editingHolidayId}`,
          payload,
          { headers }
        );
      } else {
        response = await axios.post(
          `${API_URL}/holidays`,
          payload,
          { headers }
        );
      }

      setHolidayMessage({
        type: "success",
        text:
          response.data.message ||
          "Holiday saved successfully!",
      });

      resetHolidayForm();
      await fetchHolidays();
    } catch (error) {
      setHolidayMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to save holiday.",
      });
    } finally {
      setHolidaySaving(false);
    }
  };

  const handleEditHoliday = (holiday) => {
    setEditingHolidayId(holiday._id);

    setHolidayForm({
      title: holiday.title || "",
      date: formatDateInput(holiday.date),
      description: holiday.description || "",
      type: holiday.type || "Company",
    });

    setHolidayMessage({
      type: "",
      text: "",
    });

    document.getElementById("holiday-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleDeleteHoliday = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this holiday?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const { data } = await axios.delete(
        `${API_URL}/holidays/${id}`,
        { headers }
      );

      setHolidayMessage({
        type: "success",
        text: data.message || "Holiday deleted successfully!",
      });

      if (editingHolidayId === id) {
        resetHolidayForm();
      }

      await fetchHolidays();
    } catch (error) {
      setHolidayMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to delete holiday.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const today = getLocalDate();

  const upcomingHolidays = holidays.filter(
    (holiday) => formatDateInput(holiday.date) >= today
  );

  const pastHolidays = holidays.filter(
    (holiday) => formatDateInput(holiday.date) < today
  );

  const SectionHeader = ({
    icon: Icon,
    title,
    description,
  }) => (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-xl bg-violet-50 p-3">
        <Icon size={21} className="text-violet-600" />
      </div>

      <div>
        <h2 className="font-semibold text-slate-800">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );

  const InputField = ({
    label,
    value,
    onChange,
    type = "text",
    placeholder = "",
  }) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
      />
    </div>
  );

  const TextAreaField = ({
    label,
    value,
    onChange,
    placeholder = "",
    rows = 3,
  }) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <textarea
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
      />
    </div>
  );

  const HolidayList = ({ title, items, emptyText }) => (
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <CalendarCheck size={17} className="text-violet-600" />
        {title}
        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs text-violet-700">
          {items.length}
        </span>
      </h3>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((holiday) => (
            <div
              key={holiday._id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-violet-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-xl bg-violet-50 p-3">
                  <CalendarDays
                    size={21}
                    className="text-violet-600"
                  />
                </div>

                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-800">
                    {holiday.title}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {formatDisplayDate(holiday.date)}
                  </p>

                  {holiday.description && (
                    <p className="mt-1 break-words text-xs text-slate-500">
                      {holiday.description}
                    </p>
                  )}

                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      holiday.type === "Public"
                        ? "bg-green-50 text-green-700"
                        : holiday.type === "Optional"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-violet-50 text-violet-700"
                    }`}
                  >
                    {holiday.type || "Company"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEditHoliday(holiday)}
                  className="flex items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteHoliday(holiday._id)}
                  disabled={deletingId === holiday._id}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {deletingId === holiday._id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2
          size={30}
          className="animate-spin text-violet-600"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-600">
              <SettingsIcon size={21} />
              <span className="text-sm font-semibold">
                Administration
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-800">
              Admin Settings
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Configure attendance, holidays, notifications, branding and internship policies.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-3">
            <ShieldCheck size={21} className="text-violet-600" />
            <div>
              <p className="text-xs text-slate-500">
                Settings Access
              </p>
              <p className="text-sm font-semibold text-slate-800">
                Administrator
              </p>
            </div>
          </div>
        </div>

        {/* Settings Message */}
        {message.text && (
          <div
            className={`flex items-center justify-between rounded-xl border p-3 text-sm ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}

            <button
              type="button"
              onClick={() =>
                setMessage({ type: "", text: "" })
              }
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Existing Settings Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Attendance Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeader
              icon={Clock}
              title="Attendance Rules"
              description="Configure reporting time and late attendance rules."
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <InputField
                label="Daily Reporting Time"
                type="time"
                value={settings.attendance.reportingTime}
                onChange={(e) =>
                  handleChange(
                    "attendance",
                    "reportingTime",
                    e.target.value
                  )
                }
              />

              <InputField
                label="Grace Period (Minutes)"
                type="number"
                value={settings.attendance.gracePeriodMinutes}
                onChange={(e) =>
                  handleChange(
                    "attendance",
                    "gracePeriodMinutes",
                    e.target.value
                  )
                }
              />
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Late Attendance Marking
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Automatically mark interns late after reporting time and grace period.
                </p>
              </div>

              <input
                type="checkbox"
                checked={
                  settings.attendance.markLateAfterGracePeriod
                }
                onChange={(e) =>
                  handleChange(
                    "attendance",
                    "markLateAfterGracePeriod",
                    e.target.checked
                  )
                }
                className="h-5 w-5 cursor-pointer accent-violet-600"
              />
            </div>
          </div>

          {/* Notification Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeader
              icon={Bell}
              title="Notification Templates"
              description="Customize message templates used by the portal."
            />

            <div className="space-y-4">
              <TextAreaField
                label="Welcome Notification"
                value={settings.notificationTemplates.welcome}
                onChange={(e) =>
                  handleChange(
                    "notificationTemplates",
                    "welcome",
                    e.target.value
                  )
                }
                placeholder="Enter welcome notification template..."
              />

              <TextAreaField
                label="Late Attendance Notification"
                value={settings.notificationTemplates.lateAttendance}
                onChange={(e) =>
                  handleChange(
                    "notificationTemplates",
                    "lateAttendance",
                    e.target.value
                  )
                }
                placeholder="Enter late attendance notification..."
              />

              <TextAreaField
                label="Daily Report Reminder"
                value={settings.notificationTemplates.dailyReportReminder}
                onChange={(e) =>
                  handleChange(
                    "notificationTemplates",
                    "dailyReportReminder",
                    e.target.value
                  )
                }
                placeholder="Enter daily report reminder..."
              />

              <TextAreaField
                label="Weekly Progress Reminder"
                value={settings.notificationTemplates.weeklyProgressReminder}
                onChange={(e) =>
                  handleChange(
                    "notificationTemplates",
                    "weeklyProgressReminder",
                    e.target.value
                  )
                }
                placeholder="Enter weekly progress reminder..."
              />

              <TextAreaField
                label="Announcement Template"
                value={settings.notificationTemplates.announcement}
                onChange={(e) =>
                  handleChange(
                    "notificationTemplates",
                    "announcement",
                    e.target.value
                  )
                }
                placeholder="Enter announcement template..."
              />
            </div>
          </div>

          {/* Branding Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeader
              icon={Palette}
              title="Branding Settings"
              description="Manage portal identity and appearance."
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <InputField
                label="Portal Name"
                value={settings.branding.portalName}
                onChange={(e) =>
                  handleChange(
                    "branding",
                    "portalName",
                    e.target.value
                  )
                }
                placeholder="Enter portal name"
              />

              <InputField
                label="Support Email"
                type="email"
                value={settings.branding.supportEmail}
                onChange={(e) =>
                  handleChange(
                    "branding",
                    "supportEmail",
                    e.target.value
                  )
                }
                placeholder="support@example.com"
              />

              <InputField
                label="Logo URL"
                value={settings.branding.logoUrl}
                onChange={(e) =>
                  handleChange(
                    "branding",
                    "logoUrl",
                    e.target.value
                  )
                }
                placeholder="Enter logo image URL"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Primary Brand Color
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-2">
                  <input
                    type="color"
                    value={settings.branding.primaryColor}
                    onChange={(e) =>
                      handleChange(
                        "branding",
                        "primaryColor",
                        e.target.value
                      )
                    }
                    className="h-9 w-12 cursor-pointer rounded"
                  />

                  <span className="text-sm font-medium text-slate-600">
                    {settings.branding.primaryColor}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Internship Policy */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeader
              icon={FileText}
              title="Internship Policy Settings"
              description="Manage the official internship policy information."
            />

            <div className="space-y-5">
              <InputField
                label="Policy Title"
                value={settings.internshipPolicy.policyTitle}
                onChange={(e) =>
                  handleChange(
                    "internshipPolicy",
                    "policyTitle",
                    e.target.value
                  )
                }
                placeholder="Enter policy title"
              />

              <TextAreaField
                label="Policy Content"
                value={settings.internshipPolicy.policyContent}
                onChange={(e) =>
                  handleChange(
                    "internshipPolicy",
                    "policyContent",
                    e.target.value
                  )
                }
                placeholder="Enter internship rules and policies..."
                rows={6}
              />

              <InputField
                label="Policy Document URL"
                value={settings.internshipPolicy.policyDocumentUrl}
                onChange={(e) =>
                  handleChange(
                    "internshipPolicy",
                    "policyDocumentUrl",
                    e.target.value
                  )
                }
                placeholder="Enter policy document URL"
              />
            </div>
          </div>

          {/* Save Settings Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving Settings..." : "Save All Settings"}
            </button>
          </div>
        </form>

        {/* Holiday Management */}
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionHeader
              icon={CalendarDays}
              title="Holiday Management"
              description="Add, update and manage company holidays."
            />

            <button
              type="button"
              onClick={fetchHolidays}
              disabled={holidayLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={holidayLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Holiday Message */}
          {holidayMessage.text && (
            <div
              className={`flex items-center justify-between rounded-xl border p-3 text-sm ${
                holidayMessage.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {holidayMessage.text}

              <button
                type="button"
                onClick={() =>
                  setHolidayMessage({
                    type: "",
                    text: "",
                  })
                }
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* Add / Edit Holiday Form */}
          <div
            id="holiday-form"
            className="rounded-xl border border-violet-100 bg-violet-50/40 p-5"
          >
            <div className="mb-5 flex items-center gap-2">
              {editingHolidayId ? (
                <Pencil size={19} className="text-violet-600" />
              ) : (
                <Plus size={20} className="text-violet-600" />
              )}

              <h3 className="font-semibold text-slate-800">
                {editingHolidayId ? "Edit Holiday" : "Add New Holiday"}
              </h3>
            </div>

            <form
              onSubmit={handleHolidaySubmit}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <InputField
                  label="Holiday Title *"
                  value={holidayForm.title}
                  onChange={(e) =>
                    handleHolidayChange("title", e.target.value)
                  }
                  placeholder="e.g. Republic Day"
                />

                <InputField
                  label="Holiday Date *"
                  type="date"
                  value={holidayForm.date}
                  onChange={(e) =>
                    handleHolidayChange("date", e.target.value)
                  }
                />

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Holiday Type *
                  </label>

                  <select
                    value={holidayForm.type}
                    onChange={(e) =>
                      handleHolidayChange("type", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  >
                    <option value="Public">Public Holiday</option>
                    <option value="Company">Company Holiday</option>
                    <option value="Optional">Optional Holiday</option>
                  </select>
                </div>

                <div>
                  <TextAreaField
                    label="Description"
                    value={holidayForm.description}
                    onChange={(e) =>
                      handleHolidayChange(
                        "description",
                        e.target.value
                      )
                    }
                    placeholder="Enter holiday description..."
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                {editingHolidayId && (
                  <button
                    type="button"
                    onClick={resetHolidayForm}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel Edit
                  </button>
                )}

                <button
                  type="submit"
                  disabled={holidaySaving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {holidaySaving ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  ) : editingHolidayId ? (
                    <Save size={17} />
                  ) : (
                    <Plus size={18} />
                  )}

                  {holidaySaving
                    ? "Saving..."
                    : editingHolidayId
                    ? "Update Holiday"
                    : "Add Holiday"}
                </button>
              </div>
            </form>
          </div>

          {/* Holiday Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Total Holidays
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-800">
                {holidays.length}
              </h3>
            </div>

            <div className="rounded-xl border border-violet-100 bg-violet-50 p-4">
              <p className="text-sm text-violet-700">
                Upcoming Holidays
              </p>
              <h3 className="mt-2 text-2xl font-bold text-violet-800">
                {upcomingHolidays.length}
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Past Holidays
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-800">
                {pastHolidays.length}
              </h3>
            </div>
          </div>

          {/* Holiday Lists */}
          {holidayLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2
                size={27}
                className="animate-spin text-violet-600"
              />
            </div>
          ) : (
            <div className="space-y-7">
              <HolidayList
                title="Upcoming Holidays"
                items={upcomingHolidays}
                emptyText="No upcoming holidays found."
              />

              <HolidayList
                title="Past Holidays"
                items={pastHolidays}
                emptyText="No past holidays found."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Settings;
