const express = require("express");
const router = express.Router();
const UploadController = require("../controllers/upload.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// All upload endpoints require authentication

// POST /api/upload/video - Upload video
router.post("/upload/video", authMiddleware, UploadController.uploadVideo);

// POST /api/upload/thumbnail - Upload thumbnail
router.post(
  "/upload/thumbnail",
  authMiddleware,
  UploadController.uploadThumbnail
);

// POST /api/upload/avatar - Upload avatar
router.post("/upload/avatar", authMiddleware, UploadController.uploadAvatar);

// POST /api/upload/images - Upload multiple images
router.post(
  "/upload/images",
  authMiddleware,
  UploadController.uploadMultipleImages
);

// DELETE /api/upload/video/:publicId - Delete video
router.delete(
  "/upload/video/:publicId",
  authMiddleware,
  UploadController.deleteVideo
);

// DELETE /api/upload/image/:publicId - Delete image
router.delete(
  "/upload/image/:publicId",
  authMiddleware,
  UploadController.deleteImage
);

// GET /api/upload/video/:publicId/info - Get video info
router.get(
  "/upload/video/:publicId/info",
  authMiddleware,
  UploadController.getVideoInfo
);

module.exports = router;
