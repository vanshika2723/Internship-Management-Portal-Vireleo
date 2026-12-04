const User = require("../models/User");
const WeeklyProgress = require("../models/WeeklyProgress");
const WeeklyTask = require("../models/WeeklyTask");
const TaskSubmission = require("../models/TaskSubmission");
const mongoose = require("mongoose");
const Leave = require("../models/Leave");
const Notification = require("../models/Notification");
const dns = require("dns").promises;
const net = require("net");

// --------------------------------------------------
// Check whether an IP address is public
// --------------------------------------------------
const isPrivateIP = (ip) => {
  const version = net.isIP(ip);

  if (version === 4) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;

    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }

  if (version === 6) {
    const normalized = ip.toLowerCase();

    // Allow only globally routable IPv6 addresses.
    return (
      !normalized.startsWith("2") &&
      !normalized.startsWith("3")
    );
  }

  return true;
};

// --------------------------------------------------
// Validate URL and prevent local/private addresses
// --------------------------------------------------
const validateUrlSafety = async (urlValue) => {
  let parsedUrl;

  try {
    parsedUrl = new URL(urlValue);
  } catch {
    return {
      valid: false,
      message: "Invalid URL format.",
    };
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return {
      valid: false,
      message: "Only HTTP and HTTPS links are allowed.",
    };
  }

  if (parsedUrl.username || parsedUrl.password) {
    return {
      valid: false,
      message: "URLs containing credentials are not allowed.",
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    return {
      valid: false,
      message: "Localhost and local network links are not allowed.",
    };
  }

  // Check direct IP addresses.
  if (net.isIP(hostname)) {
    if (isPrivateIP(hostname)) {
      return {
        valid: false,
        message: "Private network addresses are not allowed.",
      };
    }

    return { valid: true, parsedUrl };
  }

  // Resolve hostname and reject private IP addresses.
  try {
    const addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true,
    });

    if (!addresses.length) {
      return {
        valid: false,
        message: "Domain could not be resolved.",
      };
    }

    if (addresses.some((address) => isPrivateIP(address.address))) {
      return {
        valid: false,
        message: "Private network destinations are not allowed.",
      };
    }

    return { valid: true, parsedUrl };
  } catch {
    return {
      valid: false,
      message: "Domain could not be reached.",
    };
  }
};

// --------------------------------------------------
// Check whether an external link is accessible
// --------------------------------------------------
const checkLinkAccessibility = async (urlValue) => {
  let currentUrl = urlValue;

  try {
    for (let redirectCount = 0; redirectCount <= 5; redirectCount++) {
      const safety = await validateUrlSafety(currentUrl);

      if (!safety.valid) {
        return {
          accessible: false,
          message: safety.message,
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      let response;

      try {
        response = await fetch(currentUrl, {
          method: "HEAD",
          redirect: "manual",
          signal: controller.signal,
          headers: {
            "User-Agent": "VIRELEO-Internship-Portal/1.0",
          },
        });

        // Some hosting providers do not support HEAD.
        if (
          [403, 405, 501].includes(response.status) ||
          response.status >= 500
        ) {
          response = await fetch(currentUrl, {
            method: "GET",
            redirect: "manual",
            signal: controller.signal,
            headers: {
              Range: "bytes=0-0",
              "User-Agent": "VIRELEO-Internship-Portal/1.0",
            },
          });
        }

        // Follow redirects manually so every destination is checked.
        if (
          [301, 302, 303, 307, 308].includes(response.status)
        ) {
          const location = response.headers.get("location");

          if (!location) {
            return {
              accessible: false,
              message: "Redirect destination is missing.",
            };
          }

          if (redirectCount === 5) {
            return {
              accessible: false,
              message: "Too many redirects.",
            };
          }

          currentUrl = new URL(location, currentUrl).toString();
          continue;
        }

        if (response.status >= 200 && response.status < 300) {
          return {
            accessible: true,
            message: "Link is accessible.",
          };
        }

        return {
          accessible: false,
          message: `Link returned HTTP ${response.status}.`,
        };
      } finally {
        clearTimeout(timeout);

        if (response?.body) {
          await response.body.cancel().catch(() => {});
        }
      }
    }

    return {
      accessible: false,
      message: "Could not verify link.",
    };
  } catch (error) {
    return {
      accessible: false,
      message:
        error.name === "AbortError"
          ? "Link check timed out."
          : "Link is inaccessible or could not be verified.",
    };
  }
};
// Check approved leave exemption for this weekly task
const hasWeeklyRequirementExemption = async (internId, weeklyTask) => {
  if (!weeklyTask.startDate || !weeklyTask.endDate) {
    return false;
  }

  const approvedLeave = await Leave.findOne({
    internId,
    status: "Approved",
    weeklyRequirementExemption: true,
    startDate: { $lte: new Date(weeklyTask.endDate) },
    endDate: { $gte: new Date(weeklyTask.startDate) },
  }).select("_id");

  return Boolean(approvedLeave);
};
// --------------------------------------------------
// Check mandatory daily tasks and weekly requirements
// --------------------------------------------------
const checkWeeklyEligibility = async (
  weeklyTask,
  internId,
  submittedRequirements
) => {
  const missingItems = [];

  // Check mandatory daily tasks.
  const mandatoryDays = [
    ...new Set(
      (weeklyTask.dailyTasks || [])
        .filter((task) => task.mandatory !== false)
        .map((task) => task.day)
    ),
  ];

  for (const day of mandatoryDays) {
    const submission = await TaskSubmission.findOne({
      weeklyTask: weeklyTask._id,
      intern: internId,
      day,
      status: "Accepted",
    });

    if (!submission) {
      missingItems.push(
        `${day} daily task review is not accepted`
      );
    }
  }

  // Check mandatory weekly deliverables.
 // Check approved leave exemption.
const weeklyRequirementExempted =
  await hasWeeklyRequirementExemption(internId, weeklyTask);

// Check mandatory weekly deliverables only if not exempted.
const mandatoryRequirements = weeklyRequirementExempted
  ? []
  : (weeklyTask.weeklyRequirements || []).filter(
      (requirement) => requirement.isMandatory
    );

  for (const requirement of mandatoryRequirements) {
    const submitted = (submittedRequirements || []).find(
      (item) =>
        item.requirementType === requirement.requirementType &&
        typeof item.value === "string" &&
        item.value.trim()
    );

    if (!submitted) {
      missingItems.push(`${requirement.title} is missing`);
    }
  }

  // Validate accessibility of all submitted links.
  for (const item of submittedRequirements || []) {
    if (!item.value || !item.value.trim()) {
      continue;
    }

    const requirement = (
      weeklyTask.weeklyRequirements || []
    ).find(
      (entry) =>
        entry.requirementType === item.requirementType
    );

    if (!requirement) {
      continue;
    }

    const result = await checkLinkAccessibility(item.value.trim());

    if (!result.accessible) {
      const label =
        requirement.title ||
        item.requirementType;

      missingItems.push(
        `${label}: ${result.message}`
      );
    }
  }
return {
  eligible: missingItems.length === 0,
  missingItems,
  weeklyRequirementExempted,
};
};
// --------------------------------------------------
// Send weekly review notification to intern
// --------------------------------------------------
const sendWeeklyReviewNotification = async (
  internId,
  weeklyTask,
  decision,
  feedback = ""
) => {
  try {
    const messages = {
      Approved:
        `Congratulations! Your weekly submission "${weeklyTask.title}" has been approved and counted.`,

      Rejected:
        `Your weekly submission "${weeklyTask.title}" has been rejected. Feedback: ${feedback}`,

      "Needs Revision":
        `Your weekly submission "${weeklyTask.title}" needs revision. Please review the feedback: ${feedback}`,
    };

    await Notification.create({
      user: internId,
      title: `Weekly Submission ${decision}`,
      message: messages[decision],
      type: "Weekly Approval",
      link: "/weekly-progress",
    });
  } catch (error) {
    // Notification failure should not undo a completed review
    console.error("Weekly Review Notification Error:", error);
  }
};

// --------------------------------------------------
// Send LinkedIn sharing reminder after weekly approval
// --------------------------------------------------
const sendLinkedInReminder = async (internId, weeklyTask) => {
  try {
    const suggestedCaption =
      `I'm excited to share my progress for ${weeklyTask.title} ` +
      `as part of my internship journey at VIRELEO! ` +
      `This week helped me improve my skills and gain practical experience. ` +
      `#VIRELEO #Internship #Learning`;

    await Notification.create({
      user: internId,
      title: "Share Your Weekly Progress on LinkedIn 🚀",
      message:
        `Your weekly submission "${weeklyTask.title}" has been approved! ` +
        `Share your learning journey on LinkedIn and remember to mention VIRELEO. ` +
        `Suggested caption (you can edit it): ${suggestedCaption}`,
      type: "General",
      link: "/weekly-progress",
    });
  } catch (error) {
    console.error("LinkedIn Reminder Notification Error:", error);
  }
};
// --
// ------------------------------------------------
// Intern: Submit weekly deliverables
// --------------------------------------------------

const submitWeeklyProgress = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;

    const {
      weeklyTaskId,
      submittedRequirements,
    } = req.body;

    if (
      !weeklyTaskId ||
      !Array.isArray(submittedRequirements)
    ) {
      return res.status(400).json({
        message: "Weekly task and submission details are required.",
      });
    }

    const weeklyTask = await WeeklyTask.findOne({
      _id: weeklyTaskId,
      assignedTo: internId,
      status: "Active",
    });

    if (!weeklyTask) {
      return res.status(404).json({
        message: "Assigned weekly task not found.",
      });
    }

    // Validate submitted requirement types.
    const allowedTypes = (
      weeklyTask.weeklyRequirements || []
    ).map((item) => item.requirementType);

    const submittedTypes = new Set();

    for (const item of submittedRequirements) {
      if (
        !item.requirementType ||
        !allowedTypes.includes(item.requirementType) ||
        typeof item.value !== "string"
      ) {
        return res.status(400).json({
          message: "Invalid weekly deliverable submission.",
        });
      }

      if (submittedTypes.has(item.requirementType)) {
        return res.status(400).json({
          message: "Duplicate weekly deliverable submitted.",
        });
      }

      submittedTypes.add(item.requirementType);
    }

    // Create or find progress safely.
    const progressRecord = await WeeklyProgress.findOneAndUpdate(
      {
        weeklyTask: weeklyTaskId,
        intern: internId,
      },
      {
        $setOnInsert: {
          weeklyTask: weeklyTaskId,
          intern: internId,
          status: "Not Started",
          isCounted: false,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    if (progressRecord.isCounted) {
      return res.status(400).json({
        message: "This week has already been approved and counted.",
      });
    }

    if (progressRecord.status === "Pending Review") {
      return res.status(409).json({
        message: "Your weekly submission is already waiting for Admin review.",
      });
    }

    // Validate daily reviews and external links.
    const eligibility = await checkWeeklyEligibility(
      weeklyTask,
      internId,
      submittedRequirements
    );

    const updatedRequirements = submittedRequirements.map(
      (item) => ({
        requirementType: item.requirementType,
        value: item.value.trim(),
        submittedAt: new Date(),
      })
    );
// Preserve previous submission before updating it
const historyEntry =
  progressRecord.submittedAt ||
  progressRecord.submittedRequirements?.length
    ? {
        submittedRequirements:
          progressRecord.submittedRequirements,
        status: progressRecord.status,
        missingItems: progressRecord.missingItems,
        adminFeedback: progressRecord.adminFeedback,
        reviewedBy: progressRecord.reviewedBy,
        reviewedAt: progressRecord.reviewedAt,
        submittedAt: progressRecord.submittedAt,
      }
    : null;
    // Atomic update prevents overwriting Admin approval.
    const updatedProgress = await WeeklyProgress.findOneAndUpdate(
      {
        _id: progressRecord._id,
        isCounted: { $ne: true },
        status: { $ne: "Pending Review" },
      },
      {
        $set: {
          submittedRequirements: updatedRequirements,
          missingItems: eligibility.missingItems,
          status: eligibility.eligible
            ? "Pending Review"
            : "Incomplete",
          submittedAt: new Date(),
          adminFeedback: "",
          reviewedBy: null,
          reviewedAt: null,
          isCounted: false,
          countedAt: null,
        },
        ...(historyEntry
  ? { $push: { submissionHistory: historyEntry } }
  : {}),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Another request may have changed the status meanwhile.
    if (!updatedProgress) {
      return res.status(409).json({
        message: "Your weekly progress status has changed. Please refresh the page.",
      });
    }

    return res.status(200).json({
      message: eligibility.eligible
        ? "Weekly submission sent for Admin review."
        : "Weekly submission saved. Some mandatory items are incomplete or inaccessible.",
      progress: updatedProgress,
      missingItems: eligibility.missingItems,
    });
  } catch (error) {
    console.error("Submit Weekly Progress Error:", error);

    return res.status(500).json({
      message: "Server error while submitting weekly progress.",
    });
  }
};

// --------------------------------------------------
// Intern: Get own weekly progress
// --------------------------------------------------
const getMyWeeklyProgress = async (req, res) => {
  try {
    const internId = req.user.id || req.user._id;

    const progress = await WeeklyProgress.find({
      intern: internId,
    })
      .populate(
  "weeklyTask",
  "title weekNumber weekLabel description instructions startDate endDate dailyTasks weeklyRequirements videoSettings completionCriteria"
)
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ progress });
  } catch (error) {
    console.error("Get My Weekly Progress Error:", error);

    return res.status(500).json({
      message: "Server error while fetching weekly progress.",
    });
  }
};

// --------------------------------------------------
// Admin: Get all weekly submissions
// --------------------------------------------------
const getAllWeeklyProgress = async (req, res) => {
  try {
    const progress = await WeeklyProgress.find()
      .populate("intern", "fullName email")
      .populate(
        "weeklyTask",
        "title weekLabel startDate endDate"
      )
      .populate("reviewedBy", "fullName email")
      .sort({ updatedAt: -1 });

    return res.status(200).json({ progress });
  } catch (error) {
    console.error("Get All Weekly Progress Error:", error);

    return res.status(500).json({
      message: "Server error while fetching weekly submissions.",
    });
  }
};

// --------------------------------------------------
// Admin: Approve, reject or request revision
// --------------------------------------------------

const reviewWeeklyProgress = async (req, res) => {
  try {
    const adminId = req.user.id || req.user._id;
    const { decision, feedback } = req.body;

    if (!["Approved", "Rejected", "Needs Revision"].includes(decision)) {
      return res.status(400).json({
        message: "Invalid review decision.",
      });
    }

    if (
      ["Rejected", "Needs Revision"].includes(decision) &&
      !feedback?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide feedback for this decision.",
      });
    }

    const progress = await WeeklyProgress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        message: "Weekly progress record not found.",
      });
    }

    if (progress.isCounted) {
      return res.status(400).json({
        message: "This week has already been counted.",
      });
    }

    if (progress.status !== "Pending Review") {
      return res.status(409).json({
        message: "This submission is no longer pending review.",
      });
    }

    const weeklyTask = await WeeklyTask.findById(progress.weeklyTask);

    if (!weeklyTask) {
      return res.status(404).json({
        message: "Weekly task not found.",
      });
    }

    // ADMIN APPROVAL
    if (decision === "Approved") {
      const eligibility = await checkWeeklyEligibility(
        weeklyTask,
        progress.intern,
        progress.submittedRequirements
      );

      // Recheck eligibility before approval.
      if (!eligibility.eligible) {
        const updatedProgress = await WeeklyProgress.findOneAndUpdate(
          {
            _id: progress._id,
            isCounted: false,
            status: "Pending Review",
          },
          {
            $set: {
              status: "Incomplete",
              missingItems: eligibility.missingItems,
            },
          },
          {
            new: true,
            runValidators: true,
          }
        );

        if (!updatedProgress) {
          return res.status(409).json({
            message:
              "Submission status changed. Please refresh and review again.",
          });
        }

        return res.status(400).json({
          message:
            "Cannot approve this week. Mandatory items are incomplete or inaccessible.",
          missingItems: eligibility.missingItems,
        });
      }

      // Approve and increment completed weeks atomically.
      const session = await mongoose.startSession();

      let updatedProgress;
      let updatedIntern;

      try {
        await session.withTransaction(async () => {
          updatedProgress = await WeeklyProgress.findOneAndUpdate(
            {
              _id: progress._id,
              isCounted: false,
              status: "Pending Review",
            },
            {
              $set: {
                status: "Approved / Counted",
                isCounted: true,
                countedAt: new Date(),
                missingItems: [],
                adminFeedback: feedback?.trim() || "",
                reviewedBy: adminId,
                reviewedAt: new Date(),
              },
            },
            {
              new: true,
              runValidators: true,
              session,
            }
          );

          if (!updatedProgress) {
            throw new Error(
              "This submission is no longer pending review or has already been counted."
            );
          }

          updatedIntern = await User.findByIdAndUpdate(
            progress.intern,
            {
              $inc: {
                completedWeeks: 1,
              },
            },
            {
              new: true,
              runValidators: true,
              session,
            }
          );

          if (!updatedIntern) {
            throw new Error(
              "Intern not found. Weekly approval could not be completed."
            );
          }
        });

      await sendWeeklyReviewNotification(
  progress.intern,
  weeklyTask,
  "Approved"
);

await sendLinkedInReminder(
  progress.intern,
  weeklyTask
);

return res.status(200).json({
  message: "Week approved and counted successfully.",
  progress: updatedProgress,
  completedWeeks: updatedIntern.completedWeeks,
});
      } catch (transactionError) {
        console.error(
          "Weekly Approval Transaction Error:",
          transactionError
        );

        return res.status(400).json({
          message:
            transactionError.message ||
            "Weekly approval failed. No changes were saved.",
        });
      } finally {
        await session.endSession();
      }
      await sendWeeklyReviewNotification(
  progress.intern,
  weeklyTask,
  "Approved"
);
    }

    // REJECT OR REQUEST REVISION
    const updatedProgress = await WeeklyProgress.findOneAndUpdate(
      {
        _id: progress._id,
        isCounted: false,
        status: "Pending Review",
      },
      {
        $set: {
          status: decision,
          isCounted: false,
          countedAt: null,
          adminFeedback: feedback?.trim() || "",
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedProgress) {
      return res.status(409).json({
        message:
          "This submission has already been reviewed or counted.",
      });
    }
await sendWeeklyReviewNotification(
  progress.intern,
  weeklyTask,
  decision,
  feedback
);
    return res.status(200).json({
      message:
        decision === "Rejected"
          ? "Weekly submission rejected."
          : "Weekly submission returned for revision.",
      progress: updatedProgress,
    });
  } catch (error) {
    console.error("Review Weekly Progress Error:", error);

    return res.status(500).json({
      message: "Server error while reviewing weekly progress.",
    });
  }
};

// --------------------------------------------------
// Intern: Upload Friday video or LinkedIn screenshot
// --------------------------------------------------
const saveWeeklyProgressUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "File upload failed. Please select a file.",
      });
    }

    const { requirementType } = req.query;

    return res.status(200).json({
      message:
        requirementType === "fridayVideo"
          ? "Friday demo video uploaded successfully."
          : "LinkedIn screenshot uploaded successfully.",
      file: {
        url: req.file.path,
        publicId: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        requirementType,
      },
    });
  } catch (error) {
    console.error("Save Weekly Progress Upload Error:", error);

    return res.status(500).json({
      message: "Server error while saving uploaded file.",
    });
  }
};


module.exports = {
  submitWeeklyProgress,
  getMyWeeklyProgress,
  getAllWeeklyProgress,
  reviewWeeklyProgress,
  saveWeeklyProgressUpload,
  checkWeeklyEligibility,
  sendWeeklyReviewNotification,
  sendLinkedInReminder,
};
