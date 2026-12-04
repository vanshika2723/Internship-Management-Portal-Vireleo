
import { useEffect, useState } from "react";
import {
  GraduationCap,
  ClipboardList,
  CalendarCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  CircleUserRound,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  FileCheck,
  CheckCircle,
  Hourglass,
  AlertTriangle,
  BriefcaseBusiness,
  Bell,
  CheckCheck,
  Star,
  TrendingUp,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function Dashboard() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("vimp_user") || "{}")
  );

  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [weeklyProgress, setWeeklyProgress] = useState([]);
const [internshipPolicy, setInternshipPolicy] = useState(null);
const [policyLoading, setPolicyLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const [performanceReviews, setPerformanceReviews] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(true);
  const [performanceError, setPerformanceError] = useState("");

  const [taskLoading, setTaskLoading] = useState(true);
  const [taskError, setTaskError] = useState("");

  const today = weekdays[new Date().getDay()];

  // FETCH DASHBOARD DATA
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("vimp_token");

      if (!token) {
        setTaskLoading(false);
        setNotificationLoading(false);
        setPerformanceLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      try {
        const [
          profileResponse,
          taskResponse,
          submissionResponse,
          attendanceResponse,
          progressResponse,
          notificationResponse,
          performanceResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/auth/me`, { headers }),
          fetch(`${API_URL}/weekly-tasks/my`, { headers }),
          fetch(`${API_URL}/task-submissions/my`, { headers }),
          fetch(`${API_URL}/attendance/my`, { headers }),
          fetch(`${API_URL}/weekly-progress/my`, { headers }),
          fetch(`${API_URL}/notifications/my`, { headers }).catch(
            () => null
          ),
        fetch(`${API_URL}/performance-reviews/my`, { headers }).catch(
  () => null
),
        ]);

        const profileData = await profileResponse.json();
        const taskData = await taskResponse.json();
        const submissionData = await submissionResponse.json();
        const attendance = await attendanceResponse.json();
        const progressData = await progressResponse.json();

        if (profileResponse.ok) {
          const updatedUser = profileData.user || profileData;

          setUser(updatedUser);
          localStorage.setItem(
            "vimp_user",
            JSON.stringify(updatedUser)
          );
        }

        if (!taskResponse.ok) {
          throw new Error(
            taskData.message || "Unable to fetch assigned tasks"
          );
        }

        if (!submissionResponse.ok) {
          throw new Error(
            submissionData.message || "Unable to fetch submissions"
          );
        }

        if (!attendanceResponse.ok) {
          throw new Error(
            attendance.message || "Unable to fetch attendance"
          );
        }

        setTasks(taskData.tasks || []);
        setSubmissions(submissionData.submissions || []);

        setAttendanceData(
          Array.isArray(attendance)
            ? attendance
            : attendance.attendance || []
        );

        if (progressResponse.ok) {
          setWeeklyProgress(
            progressData.progress ||
              progressData.weeklyProgress ||
              progressData.submissions ||
              (Array.isArray(progressData) ? progressData : [])
          );
        } else {
          console.error(
            "Weekly Progress Error:",
            progressData.message
          );
        }

        // NOTIFICATIONS
        if (notificationResponse?.ok) {
          const notificationData = await notificationResponse.json();

          setNotifications(notificationData.notifications || []);
          setNotificationError("");
        } else {
          setNotificationError(
            "Unable to load notifications."
          );
        }

        // PERFORMANCE REVIEWS
        if (performanceResponse?.ok) {
          const performanceData = await performanceResponse.json();
console.log(
  "LATEST REVIEW DETAILS:",
  JSON.stringify(performanceData.reviews?.[0], null, 2)
);
          setPerformanceReviews(performanceData.reviews || []);
          setPerformanceError("");
        } else if (performanceResponse) {
          const performanceData = await performanceResponse.json();

          setPerformanceError(
            performanceData.message ||
              "Unable to load performance reviews."
          );
        } else {
          setPerformanceError(
            "Unable to connect to performance reviews."
          );
        }
      } catch (error) {
        console.error("Dashboard Error:", error);

        setTaskError(
          error.message || "Unable to load dashboard data."
        );
      } finally {
        setTaskLoading(false);
        setNotificationLoading(false);
        setPerformanceLoading(false);
      }
    };

    fetchDashboardData();
  }, []);
useEffect(() => {
  const fetchInternshipPolicy = async () => {
    const token = localStorage.getItem("vimp_token");

    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      console.log("Settings API Status:", response.status);
      console.log("Settings API Response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Unable to load settings");
      }

      const settings = data.settings || data;
      console.log("Internship Policy:", settings.internshipPolicy);

      setInternshipPolicy(settings.internshipPolicy || null);
    } catch (error) {
      console.error("Internship Policy Error:", error);
    } finally {
      setPolicyLoading(false);
    }
  };

  fetchInternshipPolicy();
}, []);
  // MARK SINGLE NOTIFICATION AS READ
  const handleMarkAsRead = async (id) => {
    const token = localStorage.getItem("vimp_token");

    try {
      const response = await fetch(
        `${API_URL}/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update notification"
        );
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (error) {
      console.error("Mark notification read error:", error);
      setNotificationError(error.message);
    }
  };

  // MARK ALL NOTIFICATIONS AS READ
  const handleMarkAllAsRead = async () => {
    const token = localStorage.getItem("vimp_token");

    setNotificationActionLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/notifications/mark-all-read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update notifications"
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setNotificationError("");
    } catch (error) {
      console.error("Mark all notifications error:", error);
      setNotificationError(error.message);
    } finally {
      setNotificationActionLoading(false);
    }
  };

  const unreadNotifications = notifications.filter(
    (item) => !item.isRead
  ).length;

  // TODAY'S TASKS
  const todayTasks = tasks.flatMap((task) => {
    const dailyTasks = (task.dailyTasks || []).filter(
      (item) => item.day === today
    );

    return dailyTasks.map((dailyTask, index) => {
      const submission = submissions.find(
        (item) =>
          String(item.weeklyTask?._id || item.weeklyTask) ===
            String(task._id) && item.day === today
      );

      return {
        ...dailyTask,
        id: `${task._id}-${index}`,
        weeklyTaskId: task._id,
        weekLabel: task.weekLabel,
        weeklyTaskTitle: task.title,
        submission,
      };
    });
  });

  // PENDING TASKS
  const pendingTasks = tasks.flatMap((task) =>
    (task.dailyTasks || [])
      .map((dailyTask, index) => {
        const submission = submissions.find(
          (item) =>
            String(item.weeklyTask?._id || item.weeklyTask) ===
              String(task._id) &&
            item.day === dailyTask.day
        );

        const status = submission?.status;

        if (
          !submission ||
          ["Needs Revision", "Rejected", "Incomplete"].includes(status)
        ) {
          return {
            ...dailyTask,
            id: `${task._id}-${index}`,
            weekLabel: task.weekLabel,
            weeklyTaskTitle: task.title,
            submission,
          };
        }

        return null;
      })
      .filter(Boolean)
  );

  // ATTENDANCE SUMMARY
  const completedDays = attendanceData.filter(
    (item) => item.clockInAt && item.clockOutAt
  ).length;

  // COMPLETED WEEKS
  const completedWeeks = Number(user.completedWeeks || 0);

  // TRIAL STATUS
  const trialStatus = user.trialStatus || "Not Started";

  // INTERNSHIP STATUS
  const internshipStatus = user.internshipStatus || "Not Started";

  const trialStatusStyles = {
    "Not Started": "bg-slate-100 text-slate-700",
    "In Progress": "bg-blue-50 text-blue-700",
    Passed: "bg-emerald-50 text-emerald-700",
    Failed: "bg-red-50 text-red-700",
  };

  const trialStatusDescriptions = {
    "Not Started": "Your trial period has not started yet.",
    "In Progress": "Your trial period is currently in progress.",
    Passed:
      "Congratulations! You have successfully passed your trial.",
    Failed: "Your trial was not approved.",
  };

  // WEEKLY PROGRESS SUMMARY
  const approvedWeeks = weeklyProgress.filter(
    (item) => item.status === "Approved / Counted"
  ).length;

  const pendingWeeks = weeklyProgress.filter(
    (item) => item.status === "Pending Review"
  ).length;

  const incompleteWeeks = weeklyProgress.filter(
    (item) => item.status === "Incomplete"
  ).length;

  // PERFORMANCE SUMMARY
  const latestReview = performanceReviews[0];

  const performanceCriteria = [
    { key: "punctuality", label: "Punctuality" },
    { key: "taskCompletion", label: "Task Completion" },
    { key: "submissionQuality", label: "Submission Quality" },
    { key: "technicalQuality", label: "Technical Quality" },
    { key: "communication", label: "Communication" },
    { key: "consistency", label: "Consistency" },
  ];

  const performanceScores = performanceCriteria.map((criteria) =>
    Number(latestReview?.scores?.[criteria.key] || 0)
  );

  const performanceAverage = latestReview
    ? Number(
        latestReview.averageScore ??
          (
            performanceScores.reduce(
              (total, score) => total + score,
              0
            ) / 6
          )
      )
    : 0;

  const performancePercentage = latestReview
    ? Number(
        latestReview.percentage ??
          ((performanceAverage / 5) * 100)
      )
    : 0;
// DETAILED PERFORMANCE METRICS
const reviewMetrics = latestReview?.performanceMetrics || {};

const attendanceMetrics = reviewMetrics.attendance || {};
const taskMetrics = reviewMetrics.tasks || {};
const dailyReportMetrics = reviewMetrics.dailyReports || {};
const weeklyMetrics = reviewMetrics.weeklyProgress || {};
const excludedDays = reviewMetrics.excludedDays || {};
  // DASHBOARD STATS
  const stats = [
    {
      title: "Attendance",
      value: `${completedDays} Days`,
      subtitle: "Attendance recorded",
      icon: CalendarCheck,
      color: "blue",
    },
    {
      title: "Daily Reports",
      value: submissions.length,
      subtitle: "Reports submitted",
      icon: ClipboardList,
      color: "violet",
    },
    {
      title: "Completed Weeks",
      value: completedWeeks,
      subtitle: "Admin approved weeks",
      icon: CalendarDays,
      color: "emerald",
    },
    {
      title: "Internship Progress",
      value: `${completedWeeks} Weeks`,
      subtitle: "Successfully counted weeks",
      icon: Clock,
      color: "amber",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Accepted":
      case "Approved / Counted":
        return "bg-emerald-50 text-emerald-700";

      case "Pending Review":
        return "bg-blue-50 text-blue-700";

      case "Needs Revision":
      case "Rejected":
      case "Incomplete":
        return "bg-amber-50 text-amber-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-3 sm:p-4 lg:p-5">
      <div className="mx-auto w-full max-w-full space-y-5">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">
              INTERN WORKSPACE
            </p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Welcome back, {user.fullName?.split(" ")[0] || "Intern"}!
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's an overview of your internship journey.
            </p>
          </div>

        </div>

        {/* INTERNSHIP BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-[#14213d] p-5 text-white sm:p-7">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-blue-300">
                <GraduationCap size={20} />
                <span className="text-sm font-medium">
                  Internship Program
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                Learn. Build. Grow.
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Stay consistent with your daily tasks, submit reports on time,
                and make every day count toward your professional growth.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <GraduationCap size={38} className="text-blue-300" />
            </div>
          </div>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorStyles[stat.color]}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* WEEKLY PROGRESS SUMMARY */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck size={22} className="text-violet-600" />

                <h3 className="text-lg font-semibold text-slate-900">
                  Weekly Progress Summary
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Track your weekly submissions and Admin approvals.
              </p>
            </div>

            <span className="w-fit rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              {weeklyProgress.length} Weekly Submissions
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle size={19} />
                <span className="text-sm font-medium">
                  Approved Weeks
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold text-emerald-800">
                {approvedWeeks}
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                Approved and counted
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-blue-700">
                <Hourglass size={19} />
                <span className="text-sm font-medium">
                  Pending Review
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold text-blue-800">
                {pendingWeeks}
              </p>

              <p className="mt-1 text-xs text-blue-700">
                Waiting for Admin
              </p>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle size={19} />
                <span className="text-sm font-medium">
                  Incomplete Weeks
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold text-amber-800">
                {incompleteWeeks}
              </p>

              <p className="mt-1 text-xs text-amber-700">
                Requirements incomplete
              </p>
            </div>
          </div>

          {weeklyProgress.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h4 className="mb-3 text-sm font-semibold text-slate-800">
                Recent Weekly Submissions
              </h4>

              <div className="space-y-2">
                {weeklyProgress.slice(0, 4).map((item, index) => (
                  <div
                    key={item._id || index}
                    className="flex flex-col justify-between gap-2 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {item.weeklyTask?.weekLabel ||
                          item.weeklyTask?.title ||
                          `Weekly Submission ${index + 1}`}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.submittedAt
                          ? `Submitted: ${new Date(
                              item.submittedAt
                            ).toLocaleDateString()}`
                          : "Submission date not available"}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        item.status
                      )}`}
                    >
                      {item.status || "Not Started"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {weeklyProgress.length === 0 && (
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-6 text-center">
              <FileCheck size={27} className="mx-auto text-slate-400" />

              <p className="mt-2 text-sm font-medium text-slate-700">
                No Weekly Progress Submitted
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Your weekly submissions will appear here.
              </p>
            </div>
          )}
        </div>

        {/* PERFORMANCE SUMMARY */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp size={22} className="text-violet-600" />

                <h3 className="text-lg font-semibold text-slate-900">
                  Performance Summary
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Review your performance evaluation and Admin feedback.
              </p>
            </div>

            {latestReview && (
              <span className="w-fit rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                {latestReview.reviewType} Review
              </span>
            )}
          </div>

          {performanceLoading ? (
            <div className="flex justify-center py-8">
              <LoaderCircle
                size={27}
                className="animate-spin text-violet-600"
              />
            </div>
          ) : performanceError ? (
            <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {performanceError}
            </div>
          ) : !latestReview ? (
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-7 text-center">
              <Star size={28} className="mx-auto text-slate-400" />

              <p className="mt-2 text-sm font-semibold text-slate-700">
                No Performance Review Yet
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Your performance evaluation will appear here after Admin creates a review.
              </p>
            </div>
          ) : (
            <>
              {/* OVERALL SCORE */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-4">
                  <p className="text-sm font-medium text-violet-700">
                    Overall Performance Score
                  </p>

                  <div className="mt-2 flex items-end gap-2">
                    <h4 className="text-3xl font-bold text-violet-900">
                      {performanceAverage.toFixed(2)}
                    </h4>

                    <span className="mb-1 text-sm text-violet-600">
                      / 5
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-violet-100">
                    <div
                      className="h-full rounded-full bg-violet-600"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, performancePercentage)
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                  <p className="text-sm font-medium text-emerald-700">
                    Performance Percentage
                  </p>

                  <h4 className="mt-2 text-3xl font-bold text-emerald-800">
                    {performancePercentage.toFixed(1)}%
                  </h4>

                  <p className="mt-2 text-xs text-emerald-700">
                    Based on six evaluation criteria
                  </p>
                </div>
              </div>
{/* PERFORMANCE METRICS */}
<div className="mt-5">
  <h4 className="mb-3 text-sm font-semibold text-slate-800">
    Performance Metrics
  </h4>

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

    {/* ATTENDANCE PERFORMANCE */}
    <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
      <p className="text-sm font-semibold text-blue-800">
        Attendance Performance
      </p>

      <h4 className="mt-2 text-2xl font-bold text-blue-900">
        {attendanceMetrics.attendancePercentage != null
          ? `${Number(attendanceMetrics.attendancePercentage).toFixed(1)}%`
          : "—"}
      </h4>

      <p className="mt-1 text-xs text-blue-700">
        {attendanceMetrics.presentDays ?? 0} /{" "}
        {attendanceMetrics.expectedWorkingDays ?? 0} present days
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Late: {attendanceMetrics.lateDays ?? 0} days
      </p>
    </div>

    {/* TASK COMPLETION */}
    <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
      <p className="text-sm font-semibold text-violet-800">
        Task Completion Performance
      </p>

      <h4 className="mt-2 text-2xl font-bold text-violet-900">
        {taskMetrics.completionPercentage != null
          ? `${Number(taskMetrics.completionPercentage).toFixed(1)}%`
          : "—"}
      </h4>

      <p className="mt-1 text-xs text-violet-700">
        {taskMetrics.acceptedTasks ?? 0} /{" "}
        {taskMetrics.mandatoryTasks ?? 0} accepted tasks
      </p>

      <p className="mt-1 text-xs text-slate-500">
        On time: {taskMetrics.acceptedOnTime ?? 0}
      </p>
    </div>

    {/* DAILY REPORT PERFORMANCE */}
    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
      <p className="text-sm font-semibold text-emerald-800">
        Daily Report Performance
      </p>

      <h4 className="mt-2 text-2xl font-bold text-emerald-900">
        {dailyReportMetrics.submissionPercentage != null
          ? `${Number(dailyReportMetrics.submissionPercentage).toFixed(1)}%`
          : "—"}
      </h4>

      <p className="mt-1 text-xs text-emerald-700">
        {dailyReportMetrics.submittedReports ?? 0} /{" "}
        {dailyReportMetrics.expectedReports ?? 0} submitted
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Accepted: {dailyReportMetrics.acceptedReports ?? 0}
      </p>
    </div>

    {/* WEEKLY PROGRESS */}
    <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
      <p className="text-sm font-semibold text-amber-800">
        Weekly Progress Performance
      </p>

      <h4 className="mt-2 text-2xl font-bold text-amber-900">
        {weeklyMetrics.weeklyProgressPercentage != null
          ? `${Number(weeklyMetrics.weeklyProgressPercentage).toFixed(1)}%`
          : "—"}
      </h4>

      <p className="mt-1 text-xs text-amber-700">
        {weeklyMetrics.countedWeeks ?? 0} /{" "}
        {weeklyMetrics.totalWeeks ?? 0} weeks counted
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Pending: {weeklyMetrics.pendingWeeks ?? 0} weeks
      </p>
    </div>

  </div>

  {/* EXCLUDED DAYS */}
  <p className="mt-3 text-xs text-slate-500">
    Excluded from attendance:{" "}
    {excludedDays.approvedLeaveDays ?? 0} approved leave days and{" "}
    {excludedDays.holidays ?? 0} holidays.
  </p>
</div>
              {/* CRITERIA SCORES */}
              <div className="mt-5">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">
                  Evaluation Criteria
                </h4>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {performanceCriteria.map((criteria) => {
                    const score = Number(
                      latestReview.scores?.[criteria.key] || 0
                    );

                    return (
                      <div
                        key={criteria.key}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-700">
                            {criteria.label}
                          </span>

                          <span className="flex items-center gap-1 text-sm font-bold text-violet-700">
                            <Star size={14} />
                            {score}/5
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-violet-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, (score / 5) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* REVIEW DETAILS */}
              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-800">
                    Review Details
                  </h4>

                  <span className="text-xs text-slate-500">
                    {latestReview.reviewPeriod}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Reviewed on:{" "}
                  {latestReview.reviewedAt
                    ? new Date(
                        latestReview.reviewedAt
                      ).toLocaleDateString()
                    : "Date not available"}
                </p>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-800">
                    Admin Feedback
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {latestReview.feedback || "No feedback provided."}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-200 pt-4">
                  <p className="text-sm font-semibold text-slate-800">
                    Improvement Suggestions
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {latestReview.improvementSuggestions ||
                      "No improvement suggestions provided."}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
{/* INTERNSHIP POLICY */}
<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
  <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
      <FileCheck size={23} />
    </div>

    <div>
      <h3 className="text-lg font-semibold text-slate-900">
        Internship Policy
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Official internship guidelines and information
      </p>
    </div>
  </div>

  {policyLoading ? (
    <p className="mt-4 text-sm text-slate-500">
      Loading internship policy...
    </p>
  ) : internshipPolicy?.policyTitle || internshipPolicy?.policyContent ? (
    <div className="mt-4 rounded-xl bg-slate-50 p-4">
      <h4 className="text-base font-semibold text-slate-800">
        {internshipPolicy.policyTitle || "Internship Policy"}
      </h4>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
        {internshipPolicy.policyContent}
      </p>

      {internshipPolicy.policyDocumentUrl && (
        <a
          href={internshipPolicy.policyDocumentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <FileCheck size={16} />
          View Policy Document
          <ArrowRight size={16} />
        </a>
      )}
    </div>
  ) : (
    <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
      Internship policy has not been published yet.
    </p>
  )}
</div>
        {/* TRIAL STATUS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <GraduationCap size={23} />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Trial Status
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your internship trial evaluation status
                </p>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                trialStatusStyles[trialStatus] ||
                trialStatusStyles["Not Started"]
              }`}
            >
              {trialStatus}
            </span>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              {trialStatusDescriptions[trialStatus] ||
                trialStatusDescriptions["Not Started"]}
            </p>
          </div>
        </div>

        {/* INTERNSHIP STATUS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BriefcaseBusiness size={23} />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Internship Status
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Your current internship progress status
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">
              {internshipStatus}
            </p>
          </div>
        </div>

        {/* RECENT NOTIFICATIONS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Bell size={22} className="text-violet-600" />

                <h3 className="text-lg font-semibold text-slate-900">
                  Recent Notifications
                </h3>

                {unreadNotifications > 0 && (
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                    {unreadNotifications} New
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Stay updated with your internship activities.
              </p>
            </div>

            {unreadNotifications > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={notificationActionLoading}
                className="flex w-fit items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
              >
                <CheckCheck size={16} />

                {notificationActionLoading
                  ? "Updating..."
                  : "Mark All as Read"}
              </button>
            )}
          </div>

          {notificationLoading ? (
            <div className="flex justify-center py-8">
              <LoaderCircle
                size={27}
                className="animate-spin text-violet-600"
              />
            </div>
          ) : notificationError ? (
            <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {notificationError}
            </div>
          ) : notifications.length === 0 ? (
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-7 text-center">
              <Bell size={28} className="mx-auto text-slate-400" />

              <p className="mt-2 text-sm font-semibold text-slate-700">
                No Notifications Yet
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Your latest updates will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <div
                  key={notification._id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                    notification.isRead
                      ? "border-slate-100 bg-slate-50"
                      : "border-violet-100 bg-violet-50/50"
                  }`}
                >
                  <div className="flex gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        notification.isRead
                          ? "bg-white text-slate-500"
                          : "bg-violet-100 text-violet-600"
                      }`}
                    >
                      <Bell size={19} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-violet-600" />
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-600">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {notification.type || "General"} ·{" "}
                        {notification.createdAt
                          ? new Date(
                              notification.createdAt
                            ).toLocaleString()
                          : ""}
                      </p>
                    </div>
                  </div>

                  {!notification.isRead && (
                    <button
                      onClick={() =>
                        handleMarkAsRead(notification._id)
                      }
                      className="w-fit rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
                    >
                      Mark as Read
                    </button>
                  )}

                  {notification.isRead && (
                    <span className="flex w-fit items-center gap-1 text-xs font-medium text-emerald-600">
                      <CheckCircle2 size={15} />
                      Read
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PENDING TASKS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <AlertCircle size={22} className="text-amber-600" />

                <h3 className="text-lg font-semibold text-slate-900">
                  Pending Tasks
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Tasks waiting for your submission or revision.
              </p>
            </div>

            <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              {pendingTasks.length} Pending
            </span>
          </div>

          {taskLoading ? (
            <div className="flex justify-center py-8">
              <LoaderCircle
                className="animate-spin text-violet-600"
                size={28}
              />
            </div>
          ) : taskError ? (
            <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {taskError}
            </div>
          ) : pendingTasks.length === 0 ? (
            <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-6 text-center">
              <CheckCircle2
                size={28}
                className="mx-auto text-emerald-600"
              />

              <p className="mt-2 text-sm font-semibold text-emerald-700">
                All Tasks Completed!
              </p>

              <p className="mt-1 text-xs text-emerald-600">
                You have no pending tasks right now.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {pendingTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {task.title}
                    </p>

                    {task.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      {task.weekLabel} · {task.weeklyTaskTitle} · {task.day}
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    {task.submission?.status || "Not Submitted"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TODAY'S TASK OVERVIEW */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <ClipboardList className="text-violet-600" size={22} />

                <h3 className="text-lg font-semibold text-slate-900">
                  Today's Task Overview
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {today} – Your assigned activities for today
              </p>
            </div>

            <span className="w-fit rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              {todayTasks.length} Tasks
            </span>
          </div>

          {taskLoading ? (
            <div className="flex justify-center py-10">
              <LoaderCircle
                className="animate-spin text-violet-600"
                size={30}
              />
            </div>
          ) : taskError ? (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={20} />
              {taskError}
            </div>
          ) : todayTasks.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 px-5 py-8 text-center">
              <CalendarDays
                size={30}
                className="mx-auto mb-3 text-slate-400"
              />

              <h4 className="font-semibold text-slate-700">
                No Tasks Assigned Today
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Your Admin has not assigned any daily tasks for {today} yet.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-violet-600">
                        <ClipboardList size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {task.title}
                        </p>

                        {task.description && (
                          <p className="mt-1 text-sm leading-5 text-slate-500">
                            {task.description}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-slate-400">
                          {task.weekLabel} · {task.weeklyTaskTitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        task.submission?.status
                      )}`}
                    >
                      {task.submission?.status || "Not Submitted"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

          {/* DAILY CHECKLIST */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Daily Checklist
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your essential daily activities
                </p>
              </div>

              <ClipboardList className="text-blue-500" size={22} />
            </div>

            <div className="mt-5 space-y-3">
              {[
                "Mark your attendance",
                "Check assigned tasks",
                "Complete daily work",
                "Submit daily report",
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-500">
                    {index + 1}
                  </div>

                  <p className="text-sm font-medium text-slate-700">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* QUICK OVERVIEW */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Internship Tips
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Stay on track during your internship.
            </p>

            <div className="mt-5 space-y-4">
              {[
                "Maintain regular attendance.",
                "Submit daily reports on time.",
                "Complete all weekly tasks.",
                "Keep your GitHub work updated.",
              ].map((tip, index) => (
                <div key={index} className="flex gap-3">
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />

                  <p className="text-sm leading-5 text-slate-600">
                    {tip}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-700">
                Stay consistent!
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-600">
                Small daily efforts lead to big results.
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM NOTICE */}
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Clock size={20} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              Keep your internship progress updated
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Attendance, tasks, reports, and weekly approvals will be tracked
              throughout your internship.
            </p>
          </div>

          <ArrowRight
            size={18}
            className="ml-auto mt-1 shrink-0 text-slate-400"
          />
        </div>
      </div>
    </div>
  );
}
