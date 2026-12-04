
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Clock,
  LoaderCircle,
  AlertCircle,
  Send,
  Code2,
  Globe,
  CheckCircle,
  X,
  Video,
  ExternalLink,
  Link as LinkIcon,
  FileText,
  Upload,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const initialForm = {
  workCompleted: "",
  workInProgress: "",
  learning: "",
  challenges: "",
  nextSteps: "",
  githubUrl: "",
  liveProjectUrl: "",
  evidence: "",
};

const requirementLabels = {
  githubUrl: "Final GitHub Repository URL",
  liveProjectUrl: "Final Live Project URL",
  fridayVideo: "Friday Working Video",
  linkedinPost: "LinkedIn Post URL",
  linkedinScreenshot: "LinkedIn Post Screenshot",
  custom: "Additional Requirement",
};

const requirementIcons = {
  githubUrl: Code2,
  liveProjectUrl: Globe,
  fridayVideo: Video,
  linkedinPost: ExternalLink,
  linkedinScreenshot: FileText,
  custom: LinkIcon,
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [weeklyProgress, setWeeklyProgress] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedDay, setSelectedDay] = useState("");
  const [form, setForm] = useState(initialForm);

  const [selectedWeeklyTask, setSelectedWeeklyTask] = useState(null);
  const [weeklyForm, setWeeklyForm] = useState({});
  const [uploadingType, setUploadingType] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [weeklySubmitting, setWeeklySubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("vimp_token");

  const fetchData = async () => {
    try {
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [taskResponse, submissionResponse, progressResponse] =
        await Promise.all([
          fetch(`${API_URL}/weekly-tasks/my`, { headers }),
          fetch(`${API_URL}/task-submissions/my`, { headers }),
          fetch(`${API_URL}/weekly-progress/my`, { headers }),
        ]);

      const taskData = await taskResponse.json();
      const submissionData = await submissionResponse.json();
      const progressData = await progressResponse.json();

      if (!taskResponse.ok) {
        throw new Error(taskData.message || "Failed to fetch tasks.");
      }

      if (!submissionResponse.ok) {
        throw new Error(
          submissionData.message || "Failed to fetch submissions."
        );
      }

      if (!progressResponse.ok) {
        throw new Error(
          progressData.message || "Failed to fetch weekly progress."
        );
      }

      setTasks(taskData.tasks || []);
      setSubmissions(submissionData.submissions || []);

      setWeeklyProgress(
        progressData.progress ||
          progressData.weeklyProgress ||
          progressData.submissions ||
          []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatDateTime = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-IN");
  };

  const getSubmission = (taskId, day) => {
    return submissions.find(
      (item) =>
        String(item.weeklyTask?._id || item.weeklyTask) === String(taskId) &&
        item.day === day
    );
  };

  const getWeeklyProgress = (taskId) => {
    return weeklyProgress.find((item) => {
      const progressTaskId = item.weeklyTask?._id || item.weeklyTask;

      return String(progressTaskId) === String(taskId);
    });
  };

  const openSubmissionForm = (task, day) => {
    const existing = getSubmission(task._id, day);

    if (existing?.status === "Accepted") return;

    setSelectedTask(task);
    setSelectedDay(day);
    setSuccess("");
    setError("");

    setForm(
      existing
        ? {
            workCompleted: existing.workCompleted || "",
            workInProgress: existing.workInProgress || "",
            learning: existing.learning || "",
            challenges: existing.challenges || "",
            nextSteps: existing.nextSteps || "",
            githubUrl: existing.githubUrl || "",
            liveProjectUrl: existing.liveProjectUrl || "",
            evidence: existing.evidence || "",
          }
        : initialForm
    );
  };

  const openWeeklyForm = (task) => {
    const existing = getWeeklyProgress(task._id);
    const values = {};

    (task.weeklyRequirements || []).forEach((requirement) => {
      const submitted = existing?.submittedRequirements?.find(
        (item) => item.requirementType === requirement.requirementType
      );

      values[requirement.requirementType] = submitted?.value || "";
    });

    setSelectedWeeklyTask(task);
    setWeeklyForm(values);
    setUploadingType("");
    setSuccess("");
    setError("");
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleWeeklyChange = (requirementType, value) => {
    setWeeklyForm((previous) => ({
      ...previous,
      [requirementType]: value,
    }));
  };

  const handleWeeklyFileUpload = async (requirementType, file) => {
    if (!file || !selectedWeeklyTask) return;

    if (!["fridayVideo", "linkedinScreenshot"].includes(requirementType)) {
      setError("This file upload type is not supported.");
      return;
    }

    const isVideo = requirementType === "fridayVideo";

    const requirement = selectedWeeklyTask.weeklyRequirements?.find(
      (item) => item.requirementType === requirementType
    );

    const allowedFormats = (
      requirement?.allowedFileTypes?.length
        ? requirement.allowedFileTypes
        : isVideo
          ? selectedWeeklyTask.videoSettings?.allowedFileTypes || [
              "mp4",
              "mov",
              "webm",
            ]
          : ["jpg", "jpeg", "png", "webp"]
    ).map((format) =>
      String(format)
        .toLowerCase()
        .replace(/^\./, "")
        .replace(/^video\//, "")
        .replace(/^image\//, "")
    );

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedFormats.includes(extension)) {
      setError(`Allowed file formats: ${allowedFormats.join(", ")}`);
      return;
    }

    const maxSizeMB = isVideo
      ? selectedWeeklyTask.videoSettings?.maxFileSizeMB || 100
      : requirement?.maxFileSizeMB || 5;

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must not exceed ${maxSizeMB} MB.`);
      return;
    }

    setUploadingType(requirementType);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadUrl = new URL(
        `${API_URL}/weekly-progress/upload-proof`
      );

      uploadUrl.searchParams.set("weeklyTaskId", selectedWeeklyTask._id);
      uploadUrl.searchParams.set("requirementType", requirementType);

      const response = await fetch(uploadUrl.toString(), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "File upload failed.");
      }

      const uploadedUrl = data.file?.url;

      if (!uploadedUrl) {
        throw new Error("Uploaded file URL was not received.");
      }

      handleWeeklyChange(requirementType, uploadedUrl);

      setSuccess(
        isVideo
          ? "Friday video uploaded successfully."
          : "LinkedIn screenshot uploaded successfully."
      );
    } catch (err) {
      setError(err.message || "File upload failed.");
    } finally {
      setUploadingType("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedTask || !selectedDay) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/task-submissions/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          weeklyTaskId: selectedTask._id,
          day: selectedDay,
          ...form,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task submission failed.");
      }

      setSuccess(data.message || "Task submitted successfully.");

      await fetchData();

      setSelectedTask(null);
      setSelectedDay("");
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWeeklySubmit = async (e) => {
    e.preventDefault();

    if (!selectedWeeklyTask) return;

    if (uploadingType) {
      setError("Please wait until the file upload is complete.");
      return;
    }

    const requirements = selectedWeeklyTask.weeklyRequirements || [];

    const missingRequired = requirements.find((requirement) => {
      if (!requirement.isMandatory) return false;

      const value = weeklyForm[requirement.requirementType];

      return !value || !value.trim();
    });

    if (missingRequired) {
      setError(
        `Please complete the mandatory requirement: ${getRequirementLabel(
          missingRequired
        )}.`
      );
      return;
    }

    setWeeklySubmitting(true);
    setError("");
    setSuccess("");

    try {
      const submittedRequirements = Object.entries(weeklyForm)
        .filter(
          ([, value]) =>
            typeof value === "string" && value.trim() !== ""
        )
        .map(([requirementType, value]) => ({
          requirementType,
          value: value.trim(),
        }));

      const response = await fetch(`${API_URL}/weekly-progress/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          weeklyTaskId: selectedWeeklyTask._id,
          submittedRequirements,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Weekly progress submission failed."
        );
      }

      setSuccess(
        data.message || "Weekly progress submitted successfully."
      );

      await fetchData();

      setSelectedWeeklyTask(null);
      setWeeklyForm({});
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setWeeklySubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Accepted":
      case "Approved / Counted":
        return "bg-emerald-50 text-emerald-700";

      case "Needs Revision":
      case "Incomplete":
      case "Rejected":
        return "bg-amber-50 text-amber-700";

      case "Pending Review":
      case "Submitted":
        return "bg-blue-50 text-blue-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getDisplayStatus = (status) => {
    return status === "Submitted" ? "Pending Review" : status;
  };

  const getRequirementLabel = (requirement) => {
    return (
      requirement.title ||
      requirementLabels[requirement.requirementType] ||
      "Additional Requirement"
    );
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 py-5 sm:px-4 md:px-5 lg:px-6">
      <div className="w-full max-w-none space-y-6">

        {/* Header */}
        <div className="mb-6">
          <p className="mb-2 text-sm font-medium text-violet-600">
            Intern Workspace
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            My Weekly Tasks
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Complete your daily tasks and submit your weekly progress for
            Admin review.
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {/* General Error */}
        {error && !selectedTask && !selectedWeeklyTask && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <ClipboardList size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Assigned Weekly Tasks
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {tasks.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <CalendarDays size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Submitted Daily Tasks
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {submissions.length}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <LoaderCircle
              className="animate-spin text-violet-600"
              size={32}
            />
          </div>
        )}

        {/* Empty State */}
        {!loading && tasks.length === 0 && !error && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <ClipboardList
              size={30}
              className="mx-auto mb-4 text-violet-500"
            />

            <h3 className="text-lg font-semibold text-slate-800">
              No tasks assigned yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Your weekly tasks will appear here once the Admin assigns them.
            </p>
          </div>
        )}

        {/* Weekly Task Cards */}
        {!loading && tasks.length > 0 && (
          <div className="w-full space-y-6">
            {tasks.map((task) => {
              const progress = getWeeklyProgress(task._id);
              const requirements = task.weeklyRequirements || [];
              const videoSettings = task.videoSettings || {};

              return (
                <div
                  key={task._id}
                  className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  {/* Task Header */}
                  <div className="border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                          {task.weekLabel || `Week ${task.weekNumber || ""}`}
                        </span>

                        <h2 className="mt-3 break-words text-xl font-bold text-slate-900">
                          {task.title}
                        </h2>

                        {task.description && (
                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </div>

                      <div className="w-fit shrink-0 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {task.status}
                      </div>
                    </div>

                    {task.instructions && (
                      <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-800">
                          <FileText size={17} />
                          Weekly Instructions
                        </div>

                        <p className="whitespace-pre-line text-sm leading-6 text-violet-700">
                          {task.instructions}
                        </p>
                      </div>
                    )}

                    {/* Dates */}
                    <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        Start: {formatDate(task.startDate)}
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        End: {formatDate(task.endDate)}
                      </div>
                    </div>
                  </div>

                  {/* Daily Tasks */}
                  <div className="p-5 sm:p-6">
                    <h3 className="mb-4 font-semibold text-slate-800">
                      Daily Plan
                    </h3>

                    <div className="space-y-3">
                      {weekdays.map((day) => {
                        const dayTasks = task.dailyTasks?.filter(
                          (item) => item.day === day
                        );

                        const submission = getSubmission(task._id, day);

                        return (
                          <div
                            key={day}
                            className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-semibold text-slate-800">
                                {day}
                              </h4>

                              {submission ? (
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                    submission.status
                                  )}`}
                                >
                                  {getDisplayStatus(submission.status)}
                                </span>
                              ) : (
                                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs text-slate-600">
                                  Not Submitted
                                </span>
                              )}
                            </div>

                            {dayTasks?.length > 0 ? (
                              <div className="space-y-3">
                                {dayTasks.map((dailyTask, index) => (
                                  <div key={index} className="flex gap-3">
                                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-500" />

                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-medium text-slate-700">
                                        {dailyTask.title}
                                      </p>

                                      {dailyTask.description && (
                                        <p className="mt-1 text-sm text-slate-500">
                                          {dailyTask.description}
                                        </p>
                                      )}

                                      {dailyTask.expectedOutcome && (
                                        <p className="mt-2 text-sm text-emerald-700">
                                          <span className="font-semibold">
                                            Expected Outcome:
                                          </span>{" "}
                                          {dailyTask.expectedOutcome}
                                        </p>
                                      )}

                                      {dailyTask.dueAt && (
                                        <p className="mt-2 flex items-center gap-2 text-xs font-medium text-amber-700">
                                          <Clock size={14} />
                                          Deadline: {formatDateTime(dailyTask.dueAt)}
                                        </p>
                                      )}

                                      {dailyTask.mandatory !== false && (
                                        <span className="mt-2 inline-flex rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                                          Mandatory
                                        </span>
                                      )}

                                      {dailyTask.mandatory === false && (
                                        <span className="mt-2 inline-flex rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
                                          Optional
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-slate-400">
                                No tasks added for this day.
                              </p>
                            )}

                            {dayTasks?.length > 0 && (
                              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                {submission?.adminFeedback && (
                                  <p className="text-sm text-amber-700">
                                    Admin Feedback: {submission.adminFeedback}
                                  </p>
                                )}

                                <button
                                  type="button"
                                  disabled={submission?.status === "Accepted"}
                                  onClick={() => openSubmissionForm(task, day)}
                                  className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-emerald-600"
                                >
                                  {submission?.status === "Accepted" ? (
                                    <>
                                      <CheckCircle size={16} />
                                      Accepted
                                    </>
                                  ) : submission ? (
                                    <>
                                      <Send size={16} />
                                      Revise / Resubmit
                                    </>
                                  ) : (
                                    <>
                                      <Send size={16} />
                                      Submit Task
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Weekly Progress Section */}
                  <div className="border-t border-slate-100 bg-violet-50/40 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Weekly Progress Submission
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Submit your final project links and Friday demonstration.
                        </p>
                      </div>

                      {progress && (
                        <span
                          className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                            progress.status
                          )}`}
                        >
                          {progress.status}
                        </span>
                      )}
                    </div>

                    {/* Friday Video Settings */}
                    {requirements.some(
                      (item) => item.requirementType === "fridayVideo"
                    ) && (
                      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <div className="mb-3 flex items-center gap-2 font-semibold text-blue-800">
                          <Video size={18} />
                          Friday Video Guidelines
                        </div>

                        <div className="grid gap-3 text-sm text-blue-700 sm:grid-cols-3">
                          <div>
                            <p className="text-xs text-blue-500">
                              Expected Duration
                            </p>
                            <p className="font-semibold">
                              {videoSettings.expectedDurationMinutes || 5} minutes
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-blue-500">
                              Maximum File Size
                            </p>
                            <p className="font-semibold">
                              {videoSettings.maxFileSizeMB || 100} MB
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-blue-500">
                              Allowed Formats
                            </p>
                            <p className="font-semibold">
                              {(videoSettings.allowedFileTypes || [
                                "mp4",
                                "mov",
                                "webm",
                              ])
                                .map((type) =>
                                  type.replace(".", "").toUpperCase()
                                )
                                .join(", ")}
                            </p>
                          </div>
                        </div>

                        {videoSettings.allowPrivateLinks && (
                          <p className="mt-3 text-xs text-blue-700">
                            Private video links are allowed. Make sure the
                            reviewer has permission to view your video.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Missing Items */}
                    {progress?.missingItems?.length > 0 && (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <p className="mb-2 text-sm font-semibold text-amber-800">
                          Items still missing:
                        </p>

                        <ul className="list-inside list-disc space-y-1 text-sm text-amber-700">
                          {progress.missingItems.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Admin Feedback */}
                    {progress?.adminFeedback && (
                      <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
                        <strong>Admin Feedback:</strong>{" "}
                        {progress.adminFeedback}
                      </div>
                    )}

                    {/* Weekly Status */}
                    {progress?.status === "Approved / Counted" ? (
                      <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                        <CheckCircle size={19} />
                        This week has been approved and counted.
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={progress?.status === "Pending Review"}
                        onClick={() => openWeeklyForm(task)}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <Send size={17} />

                        {progress?.status === "Pending Review"
                          ? "Waiting for Admin Review"
                          : progress
                            ? "Update / Resubmit Weekly Progress"
                            : "Submit Weekly Progress"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Daily Submission Form */}
        {selectedTask && (
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-violet-600">
                  Daily Task Submission
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedDay} - {selectedTask.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Fill in your daily progress details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedTask(null);
                  setError("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Work Completed *
                </label>

                <textarea
                  name="workCompleted"
                  value={form.workCompleted}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Describe the work you completed today..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Work in Progress
                </label>

                <textarea
                  name="workInProgress"
                  value={form.workInProgress}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What are you currently working on?"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Learning / Skills *
                </label>

                <textarea
                  name="learning"
                  value={form.learning}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="What did you learn today?"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Challenges / Blockers
                </label>

                <textarea
                  name="challenges"
                  value={form.challenges}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Mention any challenges or write None."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Next Steps
                </label>

                <textarea
                  name="nextSteps"
                  value={form.nextSteps}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What will you work on next?"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Code2 size={17} />
                    GitHub Repository URL
                  </label>

                  <input
                    type="url"
                    name="githubUrl"
                    value={form.githubUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/username/project"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Globe size={17} />
                    Live Project URL
                  </label>

                  <input
                    type="url"
                    name="liveProjectUrl"
                    value={form.liveProjectUrl}
                    onChange={handleChange}
                    placeholder="https://your-project.vercel.app"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Evidence / Screenshot Link
                </label>

                <input
                  type="url"
                  name="evidence"
                  value={form.evidence}
                  onChange={handleChange}
                  placeholder="Paste an accessible evidence link (optional)"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Daily Task
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
                    setError("");
                  }}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Weekly Progress Form */}
        {selectedWeeklyTask && (
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-violet-600">
                  Weekly Submission
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedWeeklyTask.weekLabel} - {selectedWeeklyTask.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Submit your weekly requirements, Friday video and LinkedIn proof.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedWeeklyTask(null);
                  setError("");
                  setUploadingType("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle size={17} />
                {success}
              </div>
            )}

            <form onSubmit={handleWeeklySubmit} className="space-y-5">
              {(selectedWeeklyTask.weeklyRequirements || []).length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                  No weekly requirements have been configured for this task.
                  Please contact your Admin.
                </div>
              ) : (
                (selectedWeeklyTask.weeklyRequirements || []).map(
                  (requirement, index) => {
                    const type = requirement.requirementType;
                    const Icon = requirementIcons[type] || LinkIcon;

                    const isFridayVideo = type === "fridayVideo";
                    const isLinkedInScreenshot =
                      type === "linkedinScreenshot";

                    const isFileRequirement =
                      isFridayVideo || isLinkedInScreenshot;

                    const currentValue = weeklyForm[type] || "";

                    const allowedFormats = (
                      requirement.allowedFileTypes?.length
                        ? requirement.allowedFileTypes
                        : isFridayVideo
                          ? selectedWeeklyTask.videoSettings
                              ?.allowedFileTypes || ["mp4", "mov", "webm"]
                          : ["jpg", "jpeg", "png", "webp"]
                    ).map((format) =>
                      String(format)
                        .toLowerCase()
                        .replace(/^\./, "")
                        .replace(/^video\//, "")
                        .replace(/^image\//, "")
                    );

                    return (
                      <div
                        key={`${type}-${index}`}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <label className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
                          <Icon size={18} />
                          {getRequirementLabel(requirement)}

                          {requirement.isMandatory ? (
                            <span className="text-red-500">*</span>
                          ) : (
                            <span className="text-xs font-normal text-slate-400">
                              (Optional)
                            </span>
                          )}
                        </label>

                        {/* Friday Video */}
                        {isFridayVideo && (
                          <div className="space-y-4">
                            {requirement.allowUrl !== false && (
                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-500">
                                  Video URL
                                </label>

                                <input
                                  type="url"
                                  value={currentValue}
                                  onChange={(e) =>
                                    handleWeeklyChange(type, e.target.value)
                                  }
                                  placeholder="https://your-video-link.com"
                                  className={inputClass}
                                />
                              </div>
                            )}

                            <div className="flex items-center gap-3">
                              <div className="h-px flex-1 bg-slate-200" />
                              <span className="text-xs font-medium text-slate-400">
                                OR UPLOAD VIDEO
                              </span>
                              <div className="h-px flex-1 bg-slate-200" />
                            </div>

                            <div>
                              <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                                <Upload size={15} />
                                Choose Friday demo video
                              </label>

                              <input
                                type="file"
                                accept={allowedFormats
                                  .map((format) => `.${format}`)
                                  .join(",")}
                                disabled={!!uploadingType}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];

                                  if (file) {
                                    handleWeeklyFileUpload(type, file);
                                  }

                                  e.target.value = "";
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-violet-700"
                              />

                              <p className="mt-2 text-xs text-slate-500">
                                Allowed formats: {allowedFormats.join(", ")}
                                {" · "}
                                Maximum size:{" "}
                                {selectedWeeklyTask.videoSettings
                                  ?.maxFileSizeMB || 100} MB
                              </p>
                            </div>

                            {uploadingType === type && (
                              <div className="flex items-center gap-2 rounded-lg bg-violet-50 p-3 text-sm text-violet-700">
                                <LoaderCircle
                                  size={17}
                                  className="animate-spin"
                                />
                                Uploading Friday video...
                              </div>
                            )}

                            {currentValue && (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                                <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                                  <CheckCircle size={17} />
                                  Video proof added
                                </div>

                                <a
                                  href={currentValue}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-2 block break-all text-xs text-blue-600 underline"
                                >
                                  View submitted video
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                        {/* LinkedIn Screenshot */}
                        {isLinkedInScreenshot && (
                          <div className="space-y-3">
                            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                              <Upload size={15} />
                              Upload LinkedIn post screenshot
                            </label>

                            <input
                              type="file"
                              accept={allowedFormats
                                .map((format) => `.${format}`)
                                .join(",")}
                              disabled={!!uploadingType}
                              onChange={(e) => {
                                const file = e.target.files?.[0];

                                if (file) {
                                  handleWeeklyFileUpload(type, file);
                                }

                                e.target.value = "";
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-violet-700"
                            />

                            <p className="text-xs text-slate-500">
                              Allowed formats: {allowedFormats.join(", ")}
                              {" · "}
                              Maximum size: {requirement.maxFileSizeMB || 5} MB
                            </p>

                            {uploadingType === type && (
                              <div className="flex items-center gap-2 rounded-lg bg-violet-50 p-3 text-sm text-violet-700">
                                <LoaderCircle
                                  size={17}
                                  className="animate-spin"
                                />
                                Uploading LinkedIn screenshot...
                              </div>
                            )}

                            {currentValue && (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                                <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                                  <CheckCircle size={17} />
                                  Screenshot uploaded
                                </div>

                                <a
                                  href={currentValue}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-2 block break-all text-xs text-blue-600 underline"
                                >
                                  View uploaded screenshot
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Normal URL Requirements */}
                        {!isFileRequirement && (
                          <input
                            type="url"
                            value={currentValue}
                            onChange={(e) =>
                              handleWeeklyChange(type, e.target.value)
                            }
                            required={requirement.isMandatory}
                            placeholder="https://..."
                            className={inputClass}
                          />
                        )}

                        {requirement.description && (
                          <p className="mt-2 text-xs text-slate-500">
                            {requirement.description}
                          </p>
                        )}

                        {requirement.dueAt && (
                          <p className="mt-2 flex items-center gap-2 text-xs font-medium text-amber-700">
                            <Clock size={14} />
                            Deadline: {formatDateTime(requirement.dueAt)}
                          </p>
                        )}

                        {requirement.maxFileSizeMB && !isFridayVideo && (
                          <p className="mt-1 text-xs text-slate-500">
                            Maximum file size: {requirement.maxFileSizeMB} MB
                          </p>
                        )}
                      </div>
                    );
                  }
                )
              )}

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={
                    weeklySubmitting ||
                    !!uploadingType ||
                    (selectedWeeklyTask.weeklyRequirements || []).length === 0
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {weeklySubmitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : uploadingType ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Uploading File...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Weekly Progress
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedWeeklyTask(null);
                    setError("");
                    setUploadingType("");
                  }}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
