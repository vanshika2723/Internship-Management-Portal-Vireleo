
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "vireleo/profile-images",
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
});
upload.uploadErrorHandler = (err, req, res, next) => {
  if (err) {
    console.error("PROFILE IMAGE UPLOAD ERROR:", err);
    console.error("Error details:", {
      message: err.message,
      http_code: err.http_code,
      name: err.name,
      storageErrors: err.storageErrors,
      cause: err.cause,
    });

    return res.status(err.http_code || 500).json({
      success: false,
      message: err.message || "Image upload failed",
    });
  }

  next();
};
module.exports = upload;
