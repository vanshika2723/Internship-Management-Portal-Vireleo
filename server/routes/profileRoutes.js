const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  uploadProfileImage,
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadProfileImage");

router.get("/", protect, getMyProfile);
router.put("/", protect, updateMyProfile);

router.post(
  "/upload-image",
  protect,
  (req, res, next) => {
    upload.single("profileImage")(req, res, (err) => {
      if (err) {
        console.error("CLOUDINARY UPLOAD ERROR:");
        console.dir(err, { depth: null });

        console.error(
          "FULL ERROR:",
          JSON.stringify(err, Object.getOwnPropertyNames(err), 2)
        );

        return res.status(err.http_code || 500).json({
          success: false,
          message: err.message || "Image upload failed",
        });
      }

      next();
    });
  },
  uploadProfileImage
);

module.exports = router;