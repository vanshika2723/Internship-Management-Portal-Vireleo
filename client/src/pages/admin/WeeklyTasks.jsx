
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Users,
  Plus,
  Trash2,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  Video,
  Code2,

  Globe,
  ShieldCheck,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const emptyDailyTask = {
  day: "Monday",
  title: "",
  description: "",
  mandatory: true,
};

const defaultWeeklyRequirements = [
  {
   requirementType: "githubUrl",
title: "Final GitHub Repository URL",
description: "Submit the GitHub repository link for the completed work.",
    isMandatory: true,
  },
  {
    requirementType: "liveProjectUrl",
    title: "Final Live Project URL",
    description: "Submit the deployed and accessible project link.",
    isMandatory: true,
  },
  {
    requirementType: "fridayVideo",
    title: "Friday Working Video",
    description:
      "Submit a video demonstrating the working project, user flow and key features.",
    isMandatory: true,
  },
  {
    requirementType: "linkedinPost",
    title: "LinkedIn Post URL",
    description: "Share a LinkedIn post about this week's work.",
    isMandatory: false,
  },
];

const getDefaultForm = () => ({
  title: "",
  weekLabel: "",
  description: "",
  startDate: "",
  endDate: "",
  assignedTo: [],
  dailyTasks: [{ ...emptyDailyTask }],
  weeklyRequirements: defaultWeeklyRequirements.map((item) => ({
    ...item,
  })),
});

export default function WeeklyTasks() {
  const [interns, setInterns] = useState([]);
  const [loadingInterns, setLoadingInterns] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState(getDefaultForm);

  useEffect(() => {
    const fetchInterns = async () => {
      try {
        const token = localStorage.getItem("vimp_token");

        const response = await fetch(`${API_URL}/admin/interns`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch interns.");
        }

        setInterns(data.interns || data.users || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingInterns(false);
      }
    };

    fetchInterns();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInternSelect = (internId) => {
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(internId)
        ? prev.assignedTo.filter((id) => id !== internId)
        : [...prev.assignedTo, internId],
    }));
  };

  const handleDailyTaskChange = (index, field, value) => {
    setForm((prev) => {
      const updatedTasks = [...prev.dailyTasks];

      updatedTasks[index] = {
        ...updatedTasks[index],
        [field]: value,
      };

      return {
        ...prev,
        dailyTasks: updatedTasks,
      };
    });
  };

  const handleRequirementChange = (index, value) => {
    setForm((prev) => {
      const updatedRequirements = [...prev.weeklyRequirements];

      updatedRequirements[index] = {
        ...updatedRequirements[index],
        isMandatory: value,
      };

      return {
        ...prev,
        weeklyRequirements: updatedRequirements,
      };
    });
  };

  const addDailyTask = () => {
    setForm((prev) => ({
      ...prev,
      dailyTasks: [...prev.dailyTasks, { ...emptyDailyTask }],
    }));
  };

  const removeDailyTask = (index) => {
    setForm((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.assignedTo.length === 0) {
      setError("Please select at least one intern.");
      return;
    }

    const incompleteTask = form.dailyTasks.some(
      (task) => !task.title.trim()
    );

    if (incompleteTask) {
      setError("Please enter a title for every daily task.");
      return;
    }

    const invalidDay = form.dailyTasks.some(
      (task) => !weekdays.includes(task.day)
    );

    if (invalidDay) {
      setError("Please select a valid weekday for every daily task.");
      return;
    }

    setSaving(true);

    try {
      const token = localStorage.getItem("vimp_token");

      const response = await fetch(`${API_URL}/weekly-tasks/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create weekly task.");
      }

      setMessage(data.message || "Weekly task created successfully!");
      setForm(getDefaultForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const requirementIcon = (type) => {
    switch (type) {
    case "githubUrl":
        return <Code2 size={20} />;
      case "liveProjectUrl":
        return <Globe size={20} />;
      case "fridayVideo":
        return <Video size={20} />;
case "linkedinPost":
  return <LinkIcon size={20} />;
      default:
        return <LinkIcon size={20} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-violet-600">
            Admin Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Create Weekly Tasks
          </h1>

          <p className="mt-2 text-slate-500">
            Create a weekly task plan, define mandatory submissions and assign
            it to interns.
          </p>
        </div>

        {/* Alerts */}
        {message && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle2 size={20} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Week Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <CalendarDays size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Week Information
                </h2>
                <p className="text-sm text-slate-500">
                  Basic details for this task pack
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Task Title
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. MERN Stack Development"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Week Label
                </label>
                <input
                  name="weekLabel"
                  value={form.weekLabel}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Week 1"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  required
                  min={form.startDate || undefined}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Week Overview
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={3}
                placeholder="Describe the goals and expected outcome of this week..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>
          </section>

          {/* Intern Assignment */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Users size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Assign Interns
                </h2>
                <p className="text-sm text-slate-500">
                  Select interns who should receive this task pack
                </p>
              </div>
            </div>

            {loadingInterns ? (
              <div className="flex items-center gap-2 py-5 text-slate-500">
                <LoaderCircle size={18} className="animate-spin" />
                Loading interns...
              </div>
            ) : interns.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No interns found.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {interns.map((intern) => (
                  <label
                    key={intern._id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      form.assignedTo.includes(intern._id)
                        ? "border-violet-400 bg-violet-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.assignedTo.includes(intern._id)}
                      onChange={() => handleInternSelect(intern._id)}
                      className="h-4 w-4 accent-violet-600"
                    />

                    <div>
                      <p className="font-medium text-slate-800">
                        {intern.fullName || intern.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {intern.email}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* Daily Tasks */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                  <ClipboardList size={22} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Daily Task Plan
                  </h2>
                  <p className="text-sm text-slate-500">
                    Add tasks for Monday to Friday
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addDailyTask}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-700 hover:bg-violet-100"
              >
                <Plus size={17} />
                Add Task
              </button>
            </div>

            <div className="space-y-4">
              {form.dailyTasks.map((task, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-medium text-slate-800">
                      Daily Task {index + 1}
                    </h3>

                    {form.dailyTasks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDailyTask(index)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Day
                      </label>

                      <select
                        value={task.day}
                        onChange={(e) =>
                          handleDailyTaskChange(index, "day", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                      >
                        {weekdays.map((day) => (
                          <option key={day} value={day}>
                            {day}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Task Title
                      </label>

                      <input
                        value={task.title}
                        onChange={(e) =>
                          handleDailyTaskChange(index, "title", e.target.value)
                        }
                        required
                        placeholder="What should the intern do?"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Instructions
                    </label>

                    <textarea
                      value={task.description}
                      onChange={(e) =>
                        handleDailyTaskChange(
                          index,
                          "description",
                          e.target.value
                        )
                      }
                      rows={2}
                      placeholder="Explain the task..."
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                    />
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <input
                      type="checkbox"
                      checked={task.mandatory}
                      onChange={(e) =>
                        handleDailyTaskChange(
                          index,
                          "mandatory",
                          e.target.checked
                        )
                      }
                      className="h-4 w-4 accent-violet-600"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      Mandatory daily submission
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly Requirements */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Weekly Submission Checklist
                </h2>
                <p className="text-sm text-slate-500">
                  Select which deliverables are compulsory for this week.
                </p>
              </div>
            </div>

            <div className="mb-4 rounded-xl bg-violet-50 p-4 text-sm text-violet-800">
              Mandatory items must be submitted before the week can be
              considered for completion.
            </div>

            <div className="space-y-3">
              {form.weeklyRequirements.map((requirement, index) => (
                <div
                  key={requirement.requirementType}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-slate-100 p-3 text-slate-600">
                      {requirementIcon(requirement.requirementType)}
                    </div>

                    <div>
                      <h3 className="font-medium text-slate-800">
                        {requirement.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {requirement.description}
                      </p>
                    </div>
                  </div>

                  <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={requirement.isMandatory}
                      onChange={(e) =>
                        handleRequirementChange(index, e.target.checked)
                      }
                      className="h-4 w-4 accent-violet-600"
                    />

                    <span className="text-sm font-medium text-slate-700">
                      Mandatory
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || loadingInterns}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Create & Assign Weekly Task
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
