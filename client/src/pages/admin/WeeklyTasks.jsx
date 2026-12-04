
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ClipboardList,
  Plus,
  Trash2,
  Loader2,
  Users,
  Building2,
  Layers,
  CalendarDays,
  Video,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("vimp_token")}`,
  "Content-Type": "application/json",
});

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

const requirementTypes = [
  { value: "githubUrl", label: "GitHub Link" },
  { value: "liveProjectUrl", label: "Live Project URL" },
  { value: "fridayVideo", label: "Friday Video" },
  { value: "linkedinPost", label: "LinkedIn Post" },
  { value: "linkedinScreenshot", label: "LinkedIn Screenshot" },
  { value: "custom", label: "Custom" },
];

const createDailyTasks = () =>
  weekdays.map((day) => ({
    day,
    title: "",
    description: "",
    expectedOutcome: "",
    dueAt: "",
    mandatory: true,
  }));

const createRequirement = () => ({
  requirementType: "custom",
  title: "",
  description: "",
  isMandatory: true,
});

const initialForm = {
  title: "",
  weekNumber: "",
  weekLabel: "",
  description: "",
  instructions: "",
  startDate: "",
  endDate: "",
  assignmentType: "Selected",
  assignedTo: [],
  targetDepartments: [],
  targetBatches: [],
  dailyTasks: createDailyTasks(),
  weeklyRequirements: [createRequirement()],
  evaluationCriteria: [],
  completionCriteria: "",
  reviewerNotes: "",
  announcementText: "",
  reminders: [],
  gracePeriodHours: 0,
  videoSettings: {
    expectedDurationMinutes: 5,
    allowedFileTypes: ["mp4", "mov", "webm"],
    maxFileSizeMB: 100,
    allowPrivateLinks: true,
  },
};

export default function WeeklyTasks() {
  const [form, setForm] = useState(initialForm);

  const [interns, setInterns] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        internResponse,
        departmentResponse,
        batchResponse,
      ] = await Promise.all([
        axios.get(`${API_URL}/admin/interns`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/departments`, {
          headers: getHeaders(),
        }),
        axios.get(`${API_URL}/batches`, {
          headers: getHeaders(),
        }),
      ]);

      const internList =
        internResponse.data.interns || [];

      const departmentList =
        departmentResponse.data.departments || [];

      const batchList =
        batchResponse.data.batches || [];

      setInterns(
        internList.filter(
          (intern) => intern.accountStatus === "Active"
        )
      );

      setDepartments(
        departmentList.filter(
          (department) => department.isActive !== false
        )
      );

      setBatches(
        batchList.filter(
          (batch) => batch.status === "Active"
        )
      );
    } catch (err) {
      console.error(
        "Weekly Tasks Fetch Error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load interns, departments or batches."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Normal form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Assignment type
  const handleAssignmentType = (type) => {
    setForm((prev) => ({
      ...prev,
      assignmentType: type,
      assignedTo: [],
      targetDepartments: [],
      targetBatches: [],
    }));
  };

  // Toggle intern
  const toggleIntern = (id) => {
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(id)
        ? prev.assignedTo.filter((item) => item !== id)
        : [...prev.assignedTo, id],
    }));
  };

  // Toggle department
  const toggleDepartment = (name) => {
    setForm((prev) => ({
      ...prev,
      targetDepartments: prev.targetDepartments.includes(name)
        ? prev.targetDepartments.filter(
            (item) => item !== name
          )
        : [...prev.targetDepartments, name],
    }));
  };

  // Toggle batch
  const toggleBatch = (name) => {
    setForm((prev) => ({
      ...prev,
      targetBatches: prev.targetBatches.includes(name)
        ? prev.targetBatches.filter(
            (item) => item !== name
          )
        : [...prev.targetBatches, name],
    }));
  };

  // Update daily task
  const updateDailyTask = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((task, i) =>
        i === index
          ? { ...task, [field]: value }
          : task
      ),
    }));
  };

  // Update requirement
  const updateRequirement = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      weeklyRequirements: prev.weeklyRequirements.map(
        (item, i) =>
          i === index
            ? { ...item, [field]: value }
            : item
      ),
    }));
  };

  // Add requirement
  const addRequirement = () => {
    setForm((prev) => ({
      ...prev,
      weeklyRequirements: [
        ...prev.weeklyRequirements,
        createRequirement(),
      ],
    }));
  };

  // Remove requirement
  const removeRequirement = (index) => {
    setForm((prev) => ({
      ...prev,
      weeklyRequirements: prev.weeklyRequirements.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // Video settings
  const updateVideoSettings = (field, value) => {
    setForm((prev) => ({
      ...prev,
      videoSettings: {
        ...prev.videoSettings,
        [field]: value,
      },
    }));
  };

  // Submit weekly task
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Required fields
    if (
      !form.title.trim() ||
      !form.weekNumber ||
      Number(form.weekNumber) < 1 ||
      !form.weekLabel.trim() ||
      !form.description.trim() ||
      !form.startDate ||
      !form.endDate
    ) {
      setError(
        "Please fill all required week details correctly."
      );
      return;
    }

    // Date validation
    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    // Assignment validation
    if (
      form.assignmentType === "Selected" &&
      form.assignedTo.length === 0
    ) {
      setError("Please select at least one intern.");
      return;
    }

    if (
      form.assignmentType === "Department" &&
      form.targetDepartments.length === 0
    ) {
      setError("Please select at least one department.");
      return;
    }

    if (
      form.assignmentType === "Batch" &&
      form.targetBatches.length === 0
    ) {
      setError("Please select at least one batch.");
      return;
    }

    // Daily task validation
    const validDailyTasks = form.dailyTasks;

    const taskDays = validDailyTasks.map(
      (task) => task.day
    );

    if (
      validDailyTasks.length !== 5 ||
      !weekdays.every((day) => taskDays.includes(day)) ||
      new Set(taskDays).size !== 5
    ) {
      setError(
        "Exactly one task for each weekday, Monday to Friday, is required."
      );
      return;
    }

    if (
      validDailyTasks.some(
        (task) => !task.title.trim()
      )
    ) {
      setError("Please enter a title for all five daily tasks.");
      return;
    }

    // Weekly requirements
    const validRequirements =
      form.weeklyRequirements.filter(
        (item) => item.title.trim()
      );

    const invalidRequirements =
      form.weeklyRequirements.some(
        (item) =>
          item.title.trim() &&
          !requirementTypes.some(
            (type) => type.value === item.requirementType
          )
      );

    if (invalidRequirements) {
      setError("Please select valid requirement types.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        weekNumber: Number(form.weekNumber),
        startDate: form.startDate,
        endDate: form.endDate,

        dailyTasks: validDailyTasks.map((task) => ({
          ...task,
          dueAt: task.dueAt || null,
        })),

        weeklyRequirements: validRequirements,

        assignedTo:
          form.assignmentType === "Selected"
            ? form.assignedTo
            : [],

        targetDepartments:
          form.assignmentType === "Department"
            ? form.targetDepartments
            : [],

        targetBatches:
          form.assignmentType === "Batch"
            ? form.targetBatches
            : [],
      };

      console.log("Weekly Task Payload:", payload);

      const response = await axios.post(
        `${API_URL}/weekly-tasks/create`,
        payload,
        {
          headers: getHeaders(),
        }
      );

      setSuccess(
        response.data.message ||
          "Weekly tasks created successfully!"
      );

      setForm({
        ...initialForm,
        dailyTasks: createDailyTasks(),
        weeklyRequirements: [createRequirement()],
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }  catch (err) {
  console.error(
    "Create Weekly Task Error:",
    err.response?.data || err
  );

  const serverError = err.response?.data;

  const errorMessage =
    Array.isArray(serverError?.error)
      ? serverError.error.join(", ")
      : typeof serverError?.error === "string"
      ? serverError.error
      : serverError?.message ||
        "Failed to create weekly tasks.";

  setError(errorMessage);
} finally {
  setSaving(false);
}
  };

  const inputClass =
    "w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 text-sm";

  const labelClass =
    "block text-sm font-semibold text-slate-700 mb-2";

  const cardClass =
    "w-full bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5";

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 lg:px-5">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-violet-600 mb-2">
              <ClipboardList size={21} />
              <span className="text-sm font-semibold">
                Administration
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Weekly Tasks Management
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Create weekly assignments and distribute tasks to interns.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700">
            <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {loading ? (
          <div className="w-full bg-white rounded-2xl border border-slate-200 py-20 flex flex-col items-center gap-3">
            <Loader2
              size={32}
              className="animate-spin text-violet-600"
            />
            <p className="text-sm text-slate-500">
              Loading interns, departments and batches...
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full space-y-6"
          >

            {/* Week Information */}
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                  <CalendarDays size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Week Information
                  </h2>
                  <p className="text-sm text-slate-500">
                    Enter the weekly assignment details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Week Title *
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: React Development - Week 1"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Week Number *
                  </label>
                  <input
                    type="number"
                    min="1"
                    name="weekNumber"
                    value={form.weekNumber}
                    onChange={handleChange}
                    placeholder="Example: 1"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Week Label *
                  </label>
                  <input
                    name="weekLabel"
                    value={form.weekLabel}
                    onChange={handleChange}
                    placeholder="Example: Week 1 - Fundamentals"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Description *
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe the purpose of this week..."
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Instructions
                </label>
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Instructions for interns..."
                  className={inputClass}
                />
              </div>
            </section>

            {/* Assignment */}
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                  <Users size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Assign Tasks
                  </h2>
                  <p className="text-sm text-slate-500">
                    Choose who should receive these weekly tasks.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    value: "Selected",
                    label: "Selected Interns",
                    icon: Users,
                  },
                  {
                    value: "Department",
                    label: "Department Wise",
                    icon: Building2,
                  },
                  {
                    value: "Batch",
                    label: "Batch Wise",
                    icon: Layers,
                  },
                  {
                    value: "All",
                    label: "All Interns",
                    icon: ClipboardList,
                  },
                ].map((option) => {
                  const Icon = option.icon;
                  const active =
                    form.assignmentType === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        handleAssignmentType(option.value)
                      }
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-center transition ${
                        active
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon size={22} />
                      <span className="text-xs sm:text-sm font-semibold">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {form.assignmentType === "Selected" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-700">
                      Select Interns
                    </h3>
                    <span className="text-xs text-violet-600 font-semibold">
                      {form.assignedTo.length} selected
                    </span>
                  </div>

                  {interns.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
                      No active interns available.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {interns.map((intern) => (
                        <label
                          key={intern._id}
                          className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-violet-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.assignedTo.includes(intern._id)}
                            onChange={() => toggleIntern(intern._id)}
                            className="accent-violet-600"
                          />

                          <div>
                            <p className="text-sm font-semibold text-slate-700">
                              {intern.fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {intern.email}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {form.assignmentType === "Department" && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-700">
                    Select Departments ({form.targetDepartments.length} selected)
                  </h3>

                  {departments.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
                      No departments available.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {departments.map((department) => (
                        <label
                          key={department._id}
                          className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-violet-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.targetDepartments.includes(department.name)}
                            onChange={() => toggleDepartment(department.name)}
                            className="accent-violet-600"
                          />
                          <span className="text-sm font-semibold text-slate-700">
                            {department.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {form.assignmentType === "Batch" && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-700">
                    Select Batches ({form.targetBatches.length} selected)
                  </h3>

                  {batches.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
                      No active batches available.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {batches.map((batch) => (
                        <label
                          key={batch._id}
                          className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-violet-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.targetBatches.includes(batch.name)}
                            onChange={() => toggleBatch(batch.name)}
                            className="accent-violet-600"
                          />

                          <div className="p-2 bg-violet-100 text-violet-600 rounded-lg">
                            <Layers size={18} />
                          </div>

                          <span className="text-sm font-semibold text-slate-800">
                            {batch.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {form.assignmentType === "All" && (
                <div className="p-4 bg-violet-50 border border-violet-200 rounded-xl">
                  <p className="text-sm text-violet-800 font-medium">
                    These weekly tasks will be assigned to all interns.
                  </p>
                  <p className="text-xs text-violet-600 mt-1">
                    Active interns currently available: {interns.length}
                  </p>
                </div>
              )}
            </section>

            {/* Daily Task Plan */}
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Daily Task Plan
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Exactly one task is required for each weekday.
                  </p>
                </div>
              </div>

              {form.dailyTasks.map((task, index) => (
                <div
                  key={task.day}
                  className="p-4 border border-slate-200 rounded-xl space-y-4"
                >
                  <h3 className="font-semibold text-violet-700">
                    {task.day}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        Task Title *
                      </label>
                      <input
                        value={task.title}
                        onChange={(e) =>
                          updateDailyTask(index, "title", e.target.value)
                        }
                        placeholder={`Enter ${task.day} task`}
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Due Date
                      </label>
                      <input
                        type="date"
                        min={form.startDate || undefined}
                        max={form.endDate || undefined}
                        value={task.dueAt}
                        onChange={(e) =>
                          updateDailyTask(index, "dueAt", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Expected Outcome
                      </label>
                      <input
                        value={task.expectedOutcome}
                        onChange={(e) =>
                          updateDailyTask(index, "expectedOutcome", e.target.value)
                        }
                        placeholder="Expected result"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Task Description
                    </label>
                    <textarea
                      rows="3"
                      value={task.description}
                      onChange={(e) =>
                        updateDailyTask(index, "description", e.target.value)
                      }
                      placeholder="Describe what the intern needs to complete..."
                      className={inputClass}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={task.mandatory}
                      onChange={(e) =>
                        updateDailyTask(index, "mandatory", e.target.checked)
                      }
                      className="accent-violet-600"
                    />
                    This task is mandatory
                  </label>
                </div>
              ))}
            </section>

            {/* Weekly Submission Checklist */}
            <section className={cardClass}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Weekly Submission Checklist
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Define what interns must submit.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addRequirement}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700"
                >
                  <Plus size={17} />
                  Add Requirement
                </button>
              </div>

              {form.weeklyRequirements.map((item, index) => (
                <div
                  key={index}
                  className="p-4 border border-slate-200 rounded-xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-700">
                      Requirement {index + 1}
                    </h3>

                    {form.weeklyRequirements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRequirement(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        Requirement Type
                      </label>

                      <select
                        value={item.requirementType}
                        onChange={(e) =>
                          updateRequirement(index, "requirementType", e.target.value)
                        }
                        className={inputClass}
                      >
                        {requirementTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Requirement Title *
                      </label>
                      <input
                        value={item.title}
                        onChange={(e) =>
                          updateRequirement(index, "title", e.target.value)
                        }
                        placeholder="Example: Submit weekly report"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Description
                    </label>
                    <textarea
                      rows="2"
                      value={item.description}
                      onChange={(e) =>
                        updateRequirement(index, "description", e.target.value)
                      }
                      placeholder="Describe submission requirement..."
                      className={inputClass}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={item.isMandatory}
                      onChange={(e) =>
                        updateRequirement(index, "isMandatory", e.target.checked)
                      }
                      className="accent-violet-600"
                    />
                    Mandatory submission
                  </label>
                </div>
              ))}
            </section>

            {/* Friday Video Settings */}
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                  <Video size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Friday Video Settings
                  </h2>
                  <p className="text-sm text-slate-500">
                    Configure weekly video submission rules.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Expected Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.videoSettings.expectedDurationMinutes}
                    onChange={(e) =>
                      updateVideoSettings(
                        "expectedDurationMinutes",
                        Number(e.target.value)
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Maximum File Size (MB)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.videoSettings.maxFileSizeMB}
                    onChange={(e) =>
                      updateVideoSettings(
                        "maxFileSizeMB",
                        Number(e.target.value)
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Allowed Video Formats
                </label>

                <div className="flex flex-wrap gap-4">
                  {["mp4", "mov", "webm"].map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <input
                        type="checkbox"
                        checked={form.videoSettings.allowedFileTypes.includes(type)}
                        onChange={(e) => {
                          const current =
                            form.videoSettings.allowedFileTypes;

                          updateVideoSettings(
                            "allowedFileTypes",
                            e.target.checked
                              ? [...current, type]
                              : current.filter((item) => item !== type)
                          );
                        }}
                        className="accent-violet-600"
                      />
                      {type.toUpperCase()}
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={form.videoSettings.allowPrivateLinks}
                  onChange={(e) =>
                    updateVideoSettings(
                      "allowPrivateLinks",
                      e.target.checked
                    )
                  }
                  className="accent-violet-600"
                />
                Allow private video links
              </label>
            </section>

            {/* Submit */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5">
              <div>
                <p className="font-semibold text-slate-800">
                  Ready to assign weekly tasks?
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Review the information before submitting.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 px-7 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Create Weekly Tasks
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
