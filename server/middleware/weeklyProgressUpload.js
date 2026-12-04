
const multer = require("multer");
const path = require("path");
const cloudinary = require("../config/cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const WeeklyTask = require("../models/WeeklyTask");

const mimeByExtension = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isVideo = file.mimetype.startsWith("video/");

    return {
      folder: isVideo
        ? "vimp/friday-demos"
        : "vimp/linkedin-screenshots",
      resource_type: isVideo ? "video" : "image",
      allowed_formats: isVideo
        ? ["mp4", "webm", "mov"]
        : ["jpg", "jpeg", "png", "webp"],
    };
  },
});

const normalizeFormats = (formats = []) =>
  formats.map((format) =>
    String(format).toLowerCase().replace(/^\./, "").replace(/^video\//, "").replace(/^image\//, "")
  );

const uploadWeeklyProgress = async (req, res, next) => {
  try {
    const { weeklyTaskId, requirementType } = req.query;

    if (!weeklyTaskId || !requirementType) {
      return res.status(400).json({
        message: "Weekly task ID and requirement type are required.",
      });
    }

    if (!["fridayVideo", "linkedinScreenshot"].includes(requirementType)) {
      return res.status(400).json({
        message: "Only Friday videos and LinkedIn screenshots can be uploaded.",
      });
    }

    const internId = req.user.id || req.user._id;

    const weeklyTask = await WeeklyTask.findOne({
      _id: weeklyTaskId,
      assignedTo: internId,
      status: "Active",
    });

    if (!weeklyTask) {
      return res.status(404).json({
        message: "Assigned active weekly task not found.",
      });
    }

    const requirement = (weeklyTask.weeklyRequirements || []).find(
      (item) => item.requirementType === requirementType
    );

    if (!requirement) {
      return res.status(400).json({
        message: "This upload requirement is not configured for this task.",
      });
    }

    let allowedFormats;
    let maxFileSizeMB;

    if (requirementType === "fridayVideo") {
      allowedFormats = normalizeFormats(
        requirement.allowedFileTypes?.length
          ? requirement.allowedFileTypes
          : weeklyTask.videoSettings?.allowedFileTypes?.length
            ? weeklyTask.videoSettings.allowedFileTypes
            : ["mp4", "webm", "mov"]
      );

      maxFileSizeMB =
        weeklyTask.videoSettings?.maxFileSizeMB || 100;
    } else {
      allowedFormats = normalizeFormats(
        requirement.allowedFileTypes?.length
          ? requirement.allowedFileTypes
          : ["jpg", "jpeg", "png", "webp"]
      );

      maxFileSizeMB = requirement.maxFileSizeMB || 5;
    }

    const fileFilter = (filterReq, file, cb) => {
      const extension = path
        .extname(file.originalname)
        .toLowerCase()
        .replace(".", "");

      const expectedMime = mimeByExtension[extension];

      if (
        !allowedFormats.includes(extension) ||
        !expectedMime ||
        expectedMime !== file.mimetype
      ) {
        return cb(
          new Error(
            `File type not allowed. Allowed formats: ${allowedFormats.join(", ")}`
          ),
          false
        );
      }

      if (
        requirementType === "fridayVideo" &&
        !file.mimetype.startsWith("video/")
      ) {
        return cb(new Error("Please upload a video file."), false);
      }

      if (
        requirementType === "linkedinScreenshot" &&
        !file.mimetype.startsWith("image/")
      ) {
        return cb(new Error("Please upload an image screenshot."), false);
      }

      cb(null, true);
    };

    const upload = multer({
      storage,
      fileFilter,
      limits: {
        fileSize: maxFileSizeMB * 1024 * 1024,
        files: 1,
      },
    }).single("file");

    upload(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message:
            error.code === "LIMIT_FILE_SIZE"
              ? `File size must not exceed ${maxFileSizeMB} MB.`
              : error.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please select a file to upload.",
        });
      }

      next();
    });
  } catch (error) {
    console.error("Weekly Progress Upload Error:", error);

    return res.status(500).json({
      message: "Server error while uploading file.",
    });
  }
};

module.exports = uploadWeeklyProgress;
