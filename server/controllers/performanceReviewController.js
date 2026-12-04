
const mongoose = require("mongoose");

const Notification = require("../models/Notification");
const PerformanceReview = require("../models/PerformanceReview");
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const TaskSubmission = require("../models/TaskSubmission");
const DailyReport = require("../models/DailyReport");
const WeeklyProgress = require("../models/WeeklyProgress");
const WeeklyTask = require("../models/WeeklyTask");
const Leave = require("../models/Leave");
const Holiday = require("../models/Holiday");

const CRITERIA = [
  "punctuality",
  "taskCompletion",
  "submissionQuality",
  "technicalQuality",
  "communication",
  "consistency",
];

const DEFAULT_WEIGHTS = {
  punctuality: 16.67,
  taskCompletion: 16.67,
  submissionQuality: 16.67,
  technicalQuality: 16.67,
  communication: 16.66,
  consistency: 16.66,
};

const getUserId = (user) => user.id || user._id;

const getDateKey = (date) => {
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
};

const getWorkingDays = (startDate, endDate) => {
  const days = [];
  const current = new Date(startDate);
  current.setUTCHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setUTCHours(0, 0, 0, 0);

  while (current <= end) {
    const day = current.getUTCDay();

    if (day !== 0 && day !== 6) {
      days.push(getDateKey(current));
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return days;
};

const percentageToScore = (percentage) => {
  if (percentage === null || percentage === undefined) return 3;

  const value = Math.max(0, Math.min(100, percentage));
  return Number((1 + (value / 100) * 4).toFixed(2));
};

const safePercentage = (completed, total) => {
  if (!total) return null;
  return (completed / total) * 100;
};

// Generate date range from supplied dates or review type
const getReviewDateRange = (body, intern) => {
  const now = new Date();

  let startDate;
  let endDate;

  if (body.startDate && body.endDate) {
    startDate = new Date(body.startDate);
    endDate = new Date(body.endDate);
  } else if (body.startDate || body.endDate) {
    throw new Error("Please provide both startDate and endDate.");
  } else if (body.reviewType === "Weekly") {
    endDate = now;
    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 6);
  } else if (body.reviewType === "Monthly") {
    endDate = now;
    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 29);
  } else {
    startDate = intern.startDate
      ? new Date(intern.startDate)
      : new Date(intern.createdAt);
    endDate = now;
  }

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    startDate > endDate
  ) {
    throw new Error("Invalid performance review date range.");
  }

  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);

  return { startDate, endDate };
};

// Calculate automatic performance metrics
const calculatePerformance = async (intern, startDate, endDate) => {
  const internId = intern._id;
  const startKey = getDateKey(startDate);
  const endKey = getDateKey(endDate);

  const workingDays = getWorkingDays(startDate, endDate);

  const [
    attendanceRecords,
    approvedLeaves,
    holidays,
    weeklyTasks,
    dailyReports,
    weeklyProgressRecords,
  ] = await Promise.all([
    Attendance.find({
      internId,
      dateKey: { $gte: startKey, $lte: endKey },
    }).lean(),

    Leave.find({
      internId,
      status: "Approved",
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    }).lean(),

    Holiday.find({
      date: { $gte: startDate, $lte: endDate },
    }).lean(),

    WeeklyTask.find({
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
      status: { $ne: "Archived" },
    }).lean(),

  DailyReport.find({
  internId: internId,
  dateKey: { $gte: startKey, $lte: endKey },
}).lean(),

    WeeklyProgress.find({
      intern: internId,
      createdAt: { $gte: startDate, $lte: endDate },
    }).lean(),
  ]);

  // Exclude weekends, approved leave and holidays from expected attendance.
  const leaveDays = new Set();

  approvedLeaves.forEach((leave) => {
    const leaveStart = new Date(
      Math.max(new Date(leave.startDate).getTime(), startDate.getTime())
    );
    const leaveEnd = new Date(
      Math.min(new Date(leave.endDate).getTime(), endDate.getTime())
    );

    const current = new Date(leaveStart);
    current.setUTCHours(0, 0, 0, 0);

    while (current <= leaveEnd) {
      leaveDays.add(getDateKey(current));
      current.setUTCDate(current.getUTCDate() + 1);
    }
  });

  const holidayDays = new Set(
    holidays.map((holiday) => getDateKey(holiday.date))
  );

  const eligibleDays = workingDays.filter(
    (day) => !leaveDays.has(day) && !holidayDays.has(day)
  );

  const attendanceMap = new Map(
    attendanceRecords.map((record) => [record.dateKey, record])
  );

  const presentRecords = attendanceRecords.filter(
    (record) => record.clockInAt
  );

  const lateCount = attendanceRecords.filter(
    (record) => record.status === "Late"
  ).length;

  const incompleteCount = attendanceRecords.filter(
    (record) => record.status === "Incomplete" || !record.clockOutAt
  ).length;

  const onTimeCount = presentRecords.filter(
    (record) =>
      record.status === "Present" && record.clockOutAt
  ).length;

  const expectedAttendanceDays = eligibleDays.length;

  const attendancePercentage = safePercentage(
    presentRecords.length,
    expectedAttendanceDays
  );

  const punctualityPercentage = safePercentage(
    onTimeCount,
    presentRecords.length
  );

  const attendanceMetrics = {
    expectedWorkingDays: expectedAttendanceDays,
    presentDays: presentRecords.length,
    lateDays: lateCount,
    missedClockOuts: incompleteCount,
    absentDays: eligibleDays.filter((day) => {
      const record = attendanceMap.get(day);
      return !record || record.status === "Absent";
    }).length,
    attendancePercentage,
    punctualityPercentage,
  };

  // Match weekly tasks assigned to this intern.
const assignedTasks = weeklyTasks.filter((task) => {
  // Older database records may not contain assignmentType.
  const assignmentType = task.assignmentType || "Selected";

  if (assignmentType === "All") return true;

  if (
    assignmentType === "Selected" &&
    (task.assignedTo || []).some(
      (id) => String(id) === String(internId)
    )
  ) {
    return true;
  }

  if (
    assignmentType === "Department" &&
    (task.targetDepartments || []).includes(intern.department)
  ) {
    return true;
  }

  if (
    assignmentType === "Batch" &&
    (task.targetBatches || []).includes(intern.batch)
  ) {
    return true;
  }

  return false;
});

  const taskIds = assignedTasks.map((task) => task._id);

  const taskSubmissions = taskIds.length
    ? await TaskSubmission.find({
        intern: internId,
        weeklyTask: { $in: taskIds },
      }).lean()
    : [];

  const submissionMap = new Map(
    taskSubmissions.map((submission) => [
      `${submission.weeklyTask}_${submission.day}`,
      submission,
    ])
  );

  let mandatoryTaskCount = 0;
  let acceptedTaskCount = 0;
  let timelyAcceptedTaskCount = 0;

  assignedTasks.forEach((task) => {
    (task.dailyTasks || []).forEach((dailyTask) => {
      if (!dailyTask.mandatory) return;

      const dueAt = dailyTask.dueAt
        ? new Date(dailyTask.dueAt)
        : null;

      if (dueAt && (dueAt < startDate || dueAt > endDate)) {
        return;
      }

      mandatoryTaskCount += 1;

      const submission = submissionMap.get(
        `${task._id}_${dailyTask.day}`
      );

      if (submission && submission.status === "Accepted") {
        acceptedTaskCount += 1;

        if (
          !dueAt ||
          new Date(submission.createdAt) <= dueAt
        ) {
          timelyAcceptedTaskCount += 1;
        }
      }
    });
  });

  const taskCompletionPercentage = safePercentage(
    timelyAcceptedTaskCount,
    mandatoryTaskCount
  );

  const taskMetrics = {
    assignedWeeklyTasks: assignedTasks.length,
    mandatoryTasks: mandatoryTaskCount,
    submittedTasks: taskSubmissions.length,
    acceptedTasks: acceptedTaskCount,
    acceptedOnTime: timelyAcceptedTaskCount,
    completionPercentage: taskCompletionPercentage,
  };

  // Daily report performance
  const submittedReports = dailyReports.filter(
    (report) =>
      report.status !== "Pending"
  );

  const acceptedReports = dailyReports.filter(
    (report) => report.status === "Accepted"
  );

  const reportSubmissionPercentage = safePercentage(
    submittedReports.length,
    eligibleDays.length
  );

  const reportAcceptancePercentage = safePercentage(
    acceptedReports.length,
    submittedReports.length
  );

  const submissionQualityPercentage =
    reportAcceptancePercentage === null
      ? reportSubmissionPercentage
      : reportAcceptancePercentage;

  const reportMetrics = {
    expectedReports: eligibleDays.length,
    submittedReports: submittedReports.length,
    acceptedReports: acceptedReports.length,
    rejectedReports: dailyReports.filter(
      (report) => report.status === "Rejected"
    ).length,
    needsRevisionReports: dailyReports.filter(
      (report) => report.status === "Needs Revision"
    ).length,
    submissionPercentage: reportSubmissionPercentage,
    acceptancePercentage: reportAcceptancePercentage,
  };

  // Weekly progress performance
  const countedWeeks = weeklyProgressRecords.filter(
    (progress) =>
      progress.isCounted === true ||
      progress.status === "Counted" ||
      progress.status === "Approved"
  ).length;

  const totalWeeklyProgress = weeklyProgressRecords.length;

  const weeklyProgressPercentage = safePercentage(
    countedWeeks,
    totalWeeklyProgress
  );

  const weeklyMetrics = {
    totalWeeks: totalWeeklyProgress,
    countedWeeks,
    pendingWeeks: weeklyProgressRecords.filter(
      (progress) =>
        progress.status === "Pending Review" ||
        progress.status === "In Progress"
    ).length,
    weeklyProgressPercentage,
  };

  // Consistency uses attendance and weekly progress when available.
  const consistencyValues = [
    attendancePercentage,
    weeklyProgressPercentage,
  ].filter((value) => value !== null);

  const consistencyPercentage = consistencyValues.length
    ? consistencyValues.reduce((sum, value) => sum + value, 0) /
      consistencyValues.length
    : null;

  const scores = {
    punctuality: percentageToScore(punctualityPercentage),
    taskCompletion: percentageToScore(taskCompletionPercentage),
    submissionQuality: percentageToScore(submissionQualityPercentage),
    consistency: percentageToScore(consistencyPercentage),

    // Admin supplies these two scores.
    technicalQuality: null,
    communication: null,
  };

  return {
    scores,
    performanceMetrics: {
      dateRange: { startDate, endDate },
      attendance: attendanceMetrics,
      tasks: taskMetrics,
      dailyReports: reportMetrics,
      weeklyProgress: weeklyMetrics,
      consistency: {
        percentage: consistencyPercentage,
      },
      excludedDays: {
        approvedLeaveDays: leaveDays.size,
        holidays: holidayDays.size,
      },
    },
  };
};

// Admin creates a performance review
const createPerformanceReview = async (req, res) => {
  try {
    const {
      intern: internId,
      reviewType,
      reviewPeriod,
      scores: adminScores,
      weights,
      feedback,
      improvementSuggestions,
      reviewerNotes,
      startDate,
      endDate,
    } = req.body;

    if (
      !internId ||
      !reviewType ||
      !reviewPeriod ||
      !feedback ||
      !adminScores
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(internId)) {
      return res.status(400).json({
        message: "Invalid intern ID.",
      });
    }

    if (!["Weekly", "Monthly", "Final"].includes(reviewType)) {
      return res.status(400).json({
        message: "Invalid review type.",
      });
    }

    const intern = await User.findOne({
      _id: internId,
      role: "Intern",
    });

    if (!intern) {
      return res.status(404).json({
        message: "Intern not found.",
      });
    }

    const { startDate: rangeStart, endDate: rangeEnd } =
      getReviewDateRange(
        { reviewType, startDate, endDate },
        intern
      );

    const automatic = await calculatePerformance(
      intern,
      rangeStart,
      rangeEnd
    );

    // Validate Admin's subjective evaluation scores.
    for (const key of ["technicalQuality", "communication"]) {
      const score = Number(adminScores[key]);

      if (!Number.isFinite(score) || score < 1 || score > 5) {
        return res.status(400).json({
          message: `${key} score must be between 1 and 5.`,
        });
      }
    }

    const finalScores = {
      ...automatic.scores,
      technicalQuality: Number(adminScores.technicalQuality),
      communication: Number(adminScores.communication),
    };

    const finalWeights = {
      ...DEFAULT_WEIGHTS,
      ...(weights || {}),
    };

    const totalWeight = CRITERIA.reduce(
      (total, key) => total + Number(finalWeights[key] || 0),
      0
    );

    if (
      CRITERIA.some(
        (key) =>
          !Number.isFinite(Number(finalWeights[key])) ||
          Number(finalWeights[key]) < 0 ||
          Number(finalWeights[key]) > 100
      ) ||
      Math.abs(totalWeight - 100) > 0.1
    ) {
      return res.status(400).json({
        message: "Performance weights must total 100.",
      });
    }

    const notes = reviewerNotes || {};

    const review = await PerformanceReview.create({
      intern: internId,
      reviewedBy: getUserId(req.user),
      department: intern.department || "",
      batch: intern.batch || "",
      reviewType,
      reviewPeriod,
      scoringScale: "1-5",
      scores: finalScores,
      weights: finalWeights,
      performanceMetrics: automatic.performanceMetrics,
      reviewerNotes: notes,
      scoreSource: "Mixed",
      feedback,
      improvementSuggestions: improvementSuggestions || "",
    });

    const populatedReview = await PerformanceReview.findById(review._id)
      .populate("intern", "fullName email department batch")
      .populate("reviewedBy", "fullName email");

    // Notify intern about new performance feedback.
    try {
      await Notification.create({
        user: internId,
        title: "New Performance Feedback ⭐",
        message: `Your ${reviewType} performance review for ${reviewPeriod} is available. Overall feedback: ${feedback}. Improvement suggestions: ${
          improvementSuggestions || "No additional suggestions."
        }`,
        type: "Performance Feedback",
        link: "/performance-reviews",
      });
    } catch (notificationError) {
      console.error(
        "PERFORMANCE FEEDBACK NOTIFICATION ERROR:",
        notificationError
      );
    }

    return res.status(201).json({
      message: "Performance review created successfully.",
      review: populatedReview,
    });
  } catch (error) {
    console.error("Create Performance Review Error:", error);

    return res.status(500).json({
      message: "Failed to create performance review.",
      error: error.message,
    });
  }
};

// Admin gets all performance reviews
const getAllPerformanceReviews = async (req, res) => {
  try {
    const reviews = await PerformanceReview.find()
      .populate("intern", "fullName email department batch")
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 })
      .lean({ virtuals: true });

    return res.status(200).json({
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get All Performance Reviews Error:", error);

    return res.status(500).json({
      message: "Failed to fetch performance reviews.",
      error: error.message,
    });
  }
};

// Intern gets their own performance reviews
const getMyPerformanceReviews = async (req, res) => {
  try {
    const userId = getUserId(req.user);

    const reviews = await PerformanceReview.find({ intern: userId })
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 })
      .lean({ virtuals: true });

    return res.status(200).json({
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get My Performance Reviews Error:", error);

    return res.status(500).json({
      message: "Failed to fetch your performance reviews.",
      error: error.message,
    });
  }
};


const getPerformanceAnalytics = async (req, res) => {
  try {
    const { department, batch } = req.query;

    const match = {};

    if (department) match.department = department;
    if (batch) match.batch = batch;

    const criteria = [
      "punctuality",
      "taskCompletion",
      "submissionQuality",
      "technicalQuality",
      "communication",
      "consistency",
    ];

    const defaultWeights = {
      punctuality: 16.67,
      taskCompletion: 16.67,
      submissionQuality: 16.67,
      technicalQuality: 16.67,
      communication: 16.66,
      consistency: 16.66,
    };

    const weightedTerms = criteria.map((key) => ({
      $multiply: [
        { $ifNull: [`$scores.${key}`, 0] },
        { $ifNull: [`$weights.${key}`, defaultWeights[key]] },
      ],
    }));

    const pipeline = [
      { $match: match },
      {
        $addFields: {
          weightedScore: {
            $divide: [
              { $add: weightedTerms },
              100,
            ],
          },
        },
      },
      {
        $addFields: {
          percentage: {
            $multiply: ["$weightedScore", 20],
          },
        },
      },
      {
        $facet: {
          departmentAnalytics: [
            {
              $group: {
                _id: {
                  $cond: [
                    {
                      $or: [
                        { $eq: ["$department", ""] },
                        { $eq: ["$department", null] },
                      ],
                    },
                    "Not specified",
                    "$department",
                  ],
                },
                totalReviews: { $sum: 1 },
                averageScore: { $avg: "$weightedScore" },
                averagePercentage: { $avg: "$percentage" },
              },
            },
            { $sort: { averagePercentage: -1 } },
          ],

          batchAnalytics: [
            {
              $group: {
                _id: {
                  $cond: [
                    {
                      $or: [
                        { $eq: ["$batch", ""] },
                        { $eq: ["$batch", null] },
                      ],
                    },
                    "Not specified",
                    "$batch",
                  ],
                },
                totalReviews: { $sum: 1 },
                averageScore: { $avg: "$weightedScore" },
                averagePercentage: { $avg: "$percentage" },
              },
            },
            { $sort: { averagePercentage: -1 } },
          ],
        },
      },
    ];

    const [analytics] = await PerformanceReview.aggregate(pipeline);

    return res.status(200).json({
      departmentAnalytics: analytics?.departmentAnalytics || [],
      batchAnalytics: analytics?.batchAnalytics || [],
    });
  } catch (error) {
    console.error("Performance Analytics Error:", error);

    return res.status(500).json({
      message: "Failed to fetch performance analytics.",
      error: error.message,
    });
  }
};


module.exports = {
  createPerformanceReview,
  getAllPerformanceReviews,
  getMyPerformanceReviews,
  getPerformanceAnalytics,
};
