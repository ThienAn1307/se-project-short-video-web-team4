const express = require("express");
const router = express.Router();
const videoProcessingController = require("../controllers/video.processing.controller");
const authenticate = require("../middlewares/auth.middleware");

// Trim/cut video
router.post("/trim", authenticate, videoProcessingController.trimVideo);

// Get video metadata
router.post(
  "/metadata",
  authenticate,
  videoProcessingController.getVideoMetadata
);

module.exports = router;
