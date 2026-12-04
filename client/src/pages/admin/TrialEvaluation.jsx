
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  ClipboardCheck,
  Clock,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  Save,
  FileText,
  MessageSquare,
  ArrowLeft,
  UserRound,
  CalendarCheck,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DAY_CRITERIA = {
  1: [
    { key: "orientation", label: "Completed orientation" },
    { key: "accessSetup", label: "System and tool access setup" },
    { key: "roleUnderstanding", label: "Understands assigned role" },
    { key: "firstTask", label: "Understood and started first assigned task" },
  ],
  2: [
    { key: "attendanceConsistency", label: "Consistent attendance" },
    { key: "communication", label: "Regular communication" },
    { key: "progressEvidence", label: "Provided progress evidence" },
  ],
  3: [
    { key: "punctuality", label: "Punctuality" },
    { key: "workQuality", label: "Quality of work" },
    { key: "taskCompletion", label: "Task completion" },
    { key: "learningAttitude", label: "Learning attitude" },
    { key: "communication", label: "Communication" },
  ],
};

const getToken = () => localStorage.getItem("vimp_token");

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getTrialDay = (startDate) => {
  if (!startDate) return 0;

  const start = new Date(startDate);
  const today = new Date();

  const startDateOnly = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  const todayDateOnly = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const difference = Math.floor(
    (todayDateOnly - startDateOnly) / (1000 * 60 * 60 * 24)
  );

  return Math.min(Math.max(difference + 1, 0), 3);
};

const getStatusStyle = (status) => {
  if (status === "Approved") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (status === "Declined") {
    return "bg-rose-50 text-rose-700";
  }

  return "bg-amber-50 text-amber-700";
};

export default function TrialEvaluation() {
  const [trials, setTrials] = useState([]);
  const [selectedTrial, setSelectedTrial] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [dailyReports, setDailyReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [activeDay, setActiveDay] = useState(1);

  const [evaluation, setEvaluation] = useState({});
  const [dayFeedback, setDayFeedback] = useState("");
  const [finalFeedback, setFinalFeedback] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const request = async (url, options = {}) => {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const fetchTrials = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/admin/trial-reviews");
      setTrials(data.trials || []);
    } catch (err) {
      setError(err.message || "Failed to load trial reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrials();
  }, []);

  const openTrial = async (trial) => {
    const internId = trial.internId?._id;

    if (!internId) {
      setError("Intern details are not available");
      return;
    }

    try {
      setDetailsLoading(true);
      setError("");
      setMessage("");

      const data = await request(
        `/admin/trial-reviews/${internId}`
      );

      setSelectedTrial(data.trialReview);
      setAttendance(data.attendance || []);
      setDailyReports(data.dailyReports || []);

      setActiveDay(1);
      setEvaluation({});
      setDayFeedback("");
      setFinalFeedback(data.trialReview?.feedback || "");
    } catch (err) {
      setError(err.message || "Failed to load trial details");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedTrial(null);
    setAttendance([]);
    setDailyReports([]);
    setEvaluation({});
    setDayFeedback("");
    setFinalFeedback("");
    setMessage("");
    setError("");
  };

  const getSavedDayReview = (day) => {
    return (
      selectedTrial?.dayReviews?.find(
        (item) => Number(item.day) === Number(day)
      ) || null
    );
  };

  const loadDayReview = (day) => {
    const saved = getSavedDayReview(day);

    setActiveDay(day);
    setEvaluation(saved?.evaluation || {});
    setDayFeedback(saved?.feedback || "");
    setMessage("");
    setError("");
  };

  // All criteria must be marked true before saving.
  const allCriteriaChecked = DAY_CRITERIA[activeDay].every(
    (item) => evaluation[item.key] === true
  );

  const saveDayReview = async () => {
    if (!selectedTrial) return;

    const internId = selectedTrial.internId?._id;

    if (!internId) return;

    if (!allCriteriaChecked) {
      setError(
        "Please complete all evaluation criteria before saving."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const data = await request(
        `/admin/trial-reviews/${internId}/day`,
        {
          method: "PATCH",
          body: JSON.stringify({
            day: activeDay,
            evaluation,
            feedback: dayFeedback,
          }),
        }
      );

      setSelectedTrial(data.trialReview);

      setMessage(
        `Day ${activeDay} evaluation saved successfully.`
      );

      await fetchTrials();
    } catch (err) {
      setError(err.message || "Failed to save evaluation");
    } finally {
      setSaving(false);
    }
  };

  const submitDecision = async (decision) => {
    if (!selectedTrial) return;

    const internId = selectedTrial.internId?._id;

    if (!internId) return;

    if (!canSubmitDecision) {
      setError(
        "Complete the trial period and all three daily evaluations first."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${decision.toLowerCase()} this trial?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const data = await request(
        `/admin/trial-reviews/${internId}/decision`,
        {
          method: "PATCH",
          body: JSON.stringify({
            decision,
            feedback: finalFeedback,
          }),
        }
      );

      setSelectedTrial(data.trialReview);
      setMessage(`Trial ${decision.toLowerCase()} successfully.`);

      await fetchTrials();
    } catch (err) {
      setError(err.message || "Failed to submit trial decision");
    } finally {
      setSaving(false);
    }
  };

  const filteredTrials = trials.filter((trial) => {
    const intern = trial.internId || {};
    const searchText = search.toLowerCase();

    return (
      (intern.fullName || "").toLowerCase().includes(searchText) ||
      (intern.email || "").toLowerCase().includes(searchText) ||
      (intern.department || "").toLowerCase().includes(searchText)
    );
  });

  const pendingCount = trials.filter(
    (trial) => trial.decision === "Pending"
  ).length;

  const approvedCount = trials.filter(
    (trial) => trial.decision === "Approved"
  ).length;

  const declinedCount = trials.filter(
    (trial) => trial.decision === "Declined"
  ).length;

  const currentDay = selectedTrial
    ? getTrialDay(selectedTrial.trialStartDate)
    : 0;

  const trialEndDate = selectedTrial
    ? new Date(selectedTrial.trialEndDate)
    : null;

  if (trialEndDate) {
    trialEndDate.setHours(23, 59, 59, 999);
  }

  const trialCompleted = trialEndDate
    ? new Date() >= trialEndDate
    : false;

  const allDaysReviewed = selectedTrial
    ? [1, 2, 3].every((day) => getSavedDayReview(day))
    : false;

  const canSubmitDecision =
    selectedTrial?.decision === "Pending" &&
    trialCompleted &&
    allDaysReviewed;

  const intern = selectedTrial?.internId || {};

  if (detailsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {!selectedTrial ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-indigo-600">
                ADMIN WORKSPACE
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-800">
                Trial Evaluation
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Review intern performance during the 3-day trial period.
              </p>
            </div>

            <button
              onClick={fetchTrials}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Trials"
              value={trials.length}
              icon={Users}
              color="indigo"
            />

            <StatCard
              title="Pending Reviews"
              value={pendingCount}
              icon={Clock}
              color="amber"
            />

            <StatCard
              title="Approved"
              value={approvedCount}
              icon={CheckCircle2}
              color="emerald"
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <XCircle className="h-4 w-4 text-rose-500" />
            {declinedCount} trial(s) declined
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Intern Trial Records
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Select an intern to review their trial evidence.
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search intern..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {error && <AlertMessage type="error" message={error} />}

            {loading ? (
              <div className="flex justify-center py-12">
                <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600" />
              </div>
            ) : filteredTrials.length === 0 ? (
              <div className="py-12 text-center">
                <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />

                <p className="mt-3 font-semibold text-slate-600">
                  No trial records found
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Trial records will appear after an Admin sets an intern's start date.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                      <th className="px-3 py-3">Intern</th>
                      <th className="px-3 py-3">Department</th>
                      <th className="px-3 py-3">Trial Period</th>
                      <th className="px-3 py-3">Decision</th>
                      <th className="px-3 py-3 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTrials.map((trial) => {
                      const person = trial.internId || {};

                      return (
                        <tr
                          key={trial._id}
                          className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                        >
                          <td className="px-3 py-4">
                            <p className="font-semibold text-slate-800">
                              {person.fullName || "Unknown Intern"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {person.email || ""}
                            </p>
                          </td>

                          <td className="px-3 py-4 text-sm text-slate-600">
                            {person.department || "Not specified"}
                          </td>

                          <td className="px-3 py-4 text-sm text-slate-600">
                            <p>{formatDate(trial.trialStartDate)}</p>

                            <p className="mt-1 text-xs text-slate-400">
                              to {formatDate(trial.trialEndDate)}
                            </p>
                          </td>

                          <td className="px-3 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                trial.decision
                              )}`}
                            >
                              {trial.decision}
                            </span>
                          </td>

                          <td className="px-3 py-4 text-right">
                            <button
                              onClick={() => openTrial(trial)}
                              className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <Eye className="h-4 w-4" />
                              Review
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div>
            <button
              onClick={closeDetails}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Trial Records
            </button>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-600">
                  INTERN TRIAL REVIEW
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-800">
                  {intern.fullName || "Intern Details"}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  {intern.email}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                  selectedTrial.decision
                )}`}
              >
                {selectedTrial.decision}
              </span>
            </div>
          </div>

          {error && <AlertMessage type="error" message={error} />}
          {message && <AlertMessage type="success" message={message} />}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <InfoCard
              icon={UserRound}
              label="Department"
              value={intern.department || "Not specified"}
            />

            <InfoCard
              icon={CalendarDays}
              label="Trial Start"
              value={formatDate(selectedTrial.trialStartDate)}
            />

            <InfoCard
              icon={CalendarCheck}
              label="Trial End"
              value={formatDate(selectedTrial.trialEndDate)}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-800">Trial Progress</h2>

            <div className="mt-5 grid grid-cols-3 gap-3">
      <div className="mt-5 grid grid-cols-3 gap-3">
  {[1, 2, 3].map((day) => {
    const saved = getSavedDayReview(day);
    const available = day <= currentDay;

    return (
      <button
        key={day}
        type="button"
        onClick={() => loadDayReview(day)}
        className={`rounded-xl border p-3 text-center transition cursor-pointer ${
          activeDay === day
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-200 bg-white hover:bg-slate-50"
        }`}
      >
        <p className="text-xs font-medium text-slate-500">
          DAY {day}
        </p>

        <p className="mt-2 text-sm font-bold text-slate-800">
          {saved ? "Reviewed" : available ? "Pending" : "Upcoming"}
        </p>

        {saved && (
          <CheckCircle2 className="mx-auto mt-2 h-5 w-5 text-emerald-600" />
        )}
      </button>
    );
  })}
</div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Current trial day:{" "}
              {currentDay === 0 ? "Not started" : `Day ${currentDay}`}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Day {activeDay} Evaluation
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Mark all criteria based on the intern's performance.
                </p>
              </div>

              {getSavedDayReview(activeDay) && (
                <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Previously Saved
                </span>
              )}
            </div>

            <div className="mt-5 space-y-3">
              {DAY_CRITERIA[activeDay].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(evaluation[item.key])}
                    disabled={
                      selectedTrial.decision !== "Pending" ||
                      activeDay > currentDay
                    }
                    onChange={(e) => {
                      setEvaluation((previous) => ({
                        ...previous,
                        [item.key]: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                  <span className="text-sm font-medium text-slate-700">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Day {activeDay} Feedback
              </label>

              <textarea
                rows="3"
                value={dayFeedback}
                disabled={
                  selectedTrial.decision !== "Pending" ||
                  activeDay > currentDay
                }
                onChange={(e) => setDayFeedback(e.target.value)}
                placeholder="Write observations or feedback for this day..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            {selectedTrial.decision === "Pending" && (
              <>
                {!allCriteriaChecked && activeDay <= currentDay && (
                  <p className="mt-3 text-xs text-amber-600">
                    Please tick all {DAY_CRITERIA[activeDay].length} criteria to enable saving.
                  </p>
                )}

                <button
                  type="button"
                  onClick={saveDayReview}
                  disabled={
                    saving ||
                    activeDay > currentDay ||
                    !allCriteriaChecked
                  }
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  Save Day {activeDay} Evaluation
                </button>
              </>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="font-bold text-slate-800">
                Attendance Evidence
              </h2>
            </div>

            {attendance.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No attendance records found for this trial period.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead className="text-xs text-slate-400">
                    <tr className="border-b border-slate-100">
                      <th className="px-3 py-3">Date</th>
                      <th className="px-3 py-3">Clock In</th>
                      <th className="px-3 py-3">Clock Out</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendance.map((item) => (
                      <tr
                        key={item._id}
                        className="border-b border-slate-50"
                      >
                        <td className="px-3 py-3 text-slate-700">
                          {formatDate(item.dateKey)}
                        </td>

                        <td className="px-3 py-3 text-slate-600">
                          {item.clockInAt
                            ? new Date(item.clockInAt).toLocaleTimeString("en-IN")
                            : "-"}
                        </td>

                        <td className="px-3 py-3 text-slate-600">
                          {item.clockOutAt
                            ? new Date(item.clockOutAt).toLocaleTimeString("en-IN")
                            : "-"}
                        </td>

                        <td className="px-3 py-3">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                            {item.status || "Not available"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              <h2 className="font-bold text-slate-800">
                Daily Report Evidence
              </h2>
            </div>

            {dailyReports.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No daily reports found for this trial period.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {dailyReports.map((report) => (
                  <div
                    key={report._id}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800">
                        {formatDate(report.dateKey || report.createdAt)}
                      </p>

                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {report.status || "Pending"}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                      {report.workCompleted || "No work description provided."}
                    </p>

                    {report.tasksWorked && (
                      <p className="mt-2 text-xs text-slate-500">
                        <strong>Tasks:</strong> {report.tasksWorked}
                      </p>
                    )}

                    {report.challenges && (
                      <p className="mt-2 text-xs text-slate-500">
                        <strong>Challenges:</strong> {report.challenges}
                      </p>
                    )}

                    {report.adminFeedback && (
                      <p className="mt-2 text-xs text-indigo-600">
                        <strong>Admin Feedback:</strong> {report.adminFeedback}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-3 text-xs">
                      {report.projectLink && (
                        <a
                          href={report.projectLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-indigo-600 hover:underline"
                        >
                          Project Link
                        </a>
                      )}

                      {report.commitLink && (
                        <a
                          href={report.commitLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-indigo-600 hover:underline"
                        >
                          Commit Link
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="font-bold text-slate-800">
                Final Trial Decision
              </h2>
            </div>

            {selectedTrial.decision !== "Pending" ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-800">
                  Trial {selectedTrial.decision}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Reviewed on {formatDate(selectedTrial.reviewedAt)}
                </p>

                {selectedTrial.feedback && (
                  <p className="mt-3 text-sm text-slate-600">
                    {selectedTrial.feedback}
                  </p>
                )}
              </div>
            ) : (
              <>
                {!trialCompleted && (
                  <AlertMessage
                    type="info"
                    message="Final decision is available only after the 3-day trial period is complete."
                  />
                )}

                {trialCompleted && !allDaysReviewed && (
                  <AlertMessage
                    type="info"
                    message="Please save evaluations for Day 1, Day 2 and Day 3 before submitting the final decision."
                  />
                )}

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Final Admin Feedback
                  </label>

                  <textarea
                    rows="3"
                    value={finalFeedback}
                    onChange={(e) => setFinalFeedback(e.target.value)}
                    placeholder="Enter final observations or decision remarks..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() => submitDecision("Approved")}
                    disabled={!canSubmitDecision || saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Trial
                  </button>

                  <button
                    onClick={() => submitDecision("Declined")}
                    disabled={!canSubmitDecision || saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <XCircle className="h-4 w-4" />
                    Decline Trial
                  </button>
                </div>
              </>
            )}

            {selectedTrial.decision === "Approved" && (
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                Trial approved. Admin can now issue the offer letter separately from the Offer Letters module.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="mt-1 text-sm font-bold text-slate-800">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function AlertMessage({ type, message }) {
  const styles = {
    error: "bg-rose-50 text-rose-700 border-rose-100",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    info: "bg-indigo-50 text-indigo-700 border-indigo-100",
  };

  const Icon =
    type === "error"
      ? AlertCircle
      : type === "success"
        ? CheckCircle2
        : MessageSquare;

  return (
    <div
      className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${styles[type]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
