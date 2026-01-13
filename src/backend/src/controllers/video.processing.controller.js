const videoProcessingService = require("../services/video.processing.service");
const cloudinary = require("../config/cloudinary");
const path = require("path");
const fs = require("fs").promises;

const VideoProcessingController = {
  /**
   * Trim/cut video
   * POST /api/videos/trim
   * Body: { videoUrl: string, startTime: number, endTime: number }
   */
  async trimVideo(req, res) {
    let downloadedFile = null;
    let trimmedFile = null;
    let thumbnailFile = null;

    try {
      const { videoUrl, startTime, endTime } = req.body;

      // Validation
      if (!videoUrl || startTime === undefined || endTime === undefined) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields: videoUrl, startTime, endTime",
        });
      }

      if (startTime < 0 || endTime <= startTime) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid time range: startTime must be >= 0 and endTime must be > startTime",
        });
      }

      const duration = endTime - startTime;
      if (duration > 5 * 60) {
        return res.status(400).json({
          success: false,
          message: "Trimmed video exceeds maximum duration of 5 minutes",
        });
      }

      // console.log("=== Starting video trim process ===");
      // console.log("Video URL:", videoUrl);
      // console.log("Trim range:", startTime, "-", endTime, "(", duration, "s)");

      // Ensure temp directory exists
      await videoProcessingService.ensureTempDir();

      // Step 1: Download video from URL (assuming Cloudinary URL)
      // For now, we'll use the URL directly if it's accessible
      // In production, you might want to download it first

      // For Cloudinary URLs, we can use them directly
      const inputPath = videoUrl;

      // Step 2: Trim video
      // console.log("Trimming video...");
      trimmedFile = await videoProcessingService.trimVideo(
        inputPath,
        startTime,
        endTime
      );
      // console.log("Video trimmed:", trimmedFile);

      // Step 3: Generate thumbnail
      // console.log("Generating thumbnail...");
      thumbnailFile = await videoProcessingService.generateThumbnail(
        trimmedFile,
        0
      );
      // console.log("Thumbnail generated:", thumbnailFile);

      // Step 4: Upload trimmed video to Cloudinary
      // console.log("Uploading trimmed video to Cloudinary...");
      const videoUploadResult = await videoProcessingService.uploadToCloudinary(
        trimmedFile
      );
      // console.log("Video uploaded:", videoUploadResult.url);
      // Step 5: Upload thumbnail to Cloudinary
      // console.log("Uploading thumbnail to Cloudinary...");
      const thumbnailResult = await cloudinary.uploader.upload(thumbnailFile, {
        resource_type: "image",
        folder: "thumbnails",
      });
      // console.log("Thumbnail uploaded:", thumbnailResult.secure_url);

      // Step 6: Clean up temporary files
      await videoProcessingService.cleanupFiles([trimmedFile, thumbnailFile]);

      // Return result
      res.json({
        success: true,
        message: "Video trimmed successfully",
        data: {
          video: {
            url: videoUploadResult.url,
            public_id: videoUploadResult.public_id,
            duration: Math.round(duration),
            format: videoUploadResult.format,
            size: videoUploadResult.bytes,
          },
          thumbnail: {
            url: thumbnailResult.secure_url,
            public_id: thumbnailResult.public_id,
          },
          trim: {
            startTime,
            endTime,
            duration,
          },
        },
      });
    } catch (error) {
      console.error("TRIM VIDEO ERROR:", error);

      // Clean up files on error
      if (trimmedFile || thumbnailFile) {
        await videoProcessingService.cleanupFiles(
          [trimmedFile, thumbnailFile].filter(Boolean)
        );
      }

      res.status(500).json({
        success: false,
        message: error.message || "Failed to trim video",
        error: process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  },

  /**
   * Get video metadata
   * POST /api/videos/metadata
   * Body: { videoUrl: string }
   */
  async getVideoMetadata(req, res) {
    try {
      const { videoUrl } = req.body;

      if (!videoUrl) {
        return res.status(400).json({
          success: false,
          message: "Missing required field: videoUrl",
        });
      }

      const metadata = await videoProcessingService.getVideoMetadata(videoUrl);

      res.json({
        success: true,
        data: metadata,
      });
    } catch (error) {
      console.error("GET METADATA ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Failed to get video metadata",
      });
    }
  },
};

module.exports = VideoProcessingController;
