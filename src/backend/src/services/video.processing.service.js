const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;
const path = require("path");
const fs = require("fs").promises;
const { v4: uuidv4 } = require("uuid");
const cloudinary = require("../config/cloudinary");

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegPath);

class VideoProcessingService {
  /**
   * Trim/cut video
   * @param {string} inputPath - Path to input video file
   * @param {number} startTime - Start time in seconds
   * @param {number} endTime - End time in seconds
   * @returns {Promise<string>} - Path to trimmed video file
   */
  async trimVideo(inputPath, startTime, endTime) {
    return new Promise((resolve, reject) => {
      const outputFileName = `trimmed_${uuidv4()}.mp4`;
      const outputPath = path.join(process.cwd(), "temp", outputFileName);

      const duration = endTime - startTime;

      if (duration <= 0) {
        return reject(
          new Error(
            "Invalid trim range: end time must be greater than start time"
          )
        );
      }

      if (duration > 5 * 60) {
        // Max 5 minutes
        return reject(
          new Error("Trimmed video exceeds maximum duration of 5 minutes")
        );
      }

      console.log(
        `Trimming video from ${startTime}s to ${endTime}s (duration: ${duration}s)`
      );

      ffmpeg(inputPath)
        .setStartTime(startTime)
        .setDuration(duration)
        .output(outputPath)
        .outputOptions([
          "-c:v libx264", // Video codec
          "-preset fast", // Encoding preset
          "-crf 23", // Quality (lower = better, 18-28 recommended)
          "-c:a aac", // Audio codec
          "-b:a 128k", // Audio bitrate
          "-movflags +faststart", // Enable streaming
        ])
        .on("start", (commandLine) => {
          console.log("FFmpeg command:", commandLine);
        })
        .on("progress", (progress) => {
          if (progress.percent) {
            console.log(`Processing: ${Math.round(progress.percent)}% done`);
          }
        })
        .on("end", () => {
          console.log("Video trimming finished successfully");
          resolve(outputPath);
        })
        .on("error", (err) => {
          console.error("Error trimming video:", err);
          reject(new Error(`Video processing failed: ${err.message}`));
        })
        .run();
    });
  }

  /**
   * Upload trimmed video to Cloudinary
   * @param {string} videoPath - Path to video file
   * @returns {Promise<object>} - Cloudinary upload result
   */
  async uploadToCloudinary(videoPath) {
    try {
      const result = await cloudinary.uploader.upload(videoPath, {
        resource_type: "video",
        folder: "videos",
        chunk_size: 6000000, // 6MB chunks
        eager: [
          {
            streaming_profile: "hd",
            format: "mp4",
          },
        ],
        eager_async: true,
      });

      return {
        url: result.secure_url,
        public_id: result.public_id,
        duration: result.duration,
        format: result.format,
        bytes: result.bytes,
      };
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw new Error(`Failed to upload video: ${error.message}`);
    }
  }

  /**
   * Generate thumbnail from video
   * @param {string} videoPath - Path to video file
   * @param {number} timeInSeconds - Time to capture thumbnail (default: 1 second)
   * @returns {Promise<string>} - Path to thumbnail file
   */
  async generateThumbnail(videoPath, timeInSeconds = 1) {
    return new Promise((resolve, reject) => {
      const thumbnailFileName = `thumb_${uuidv4()}.jpg`;
      const thumbnailPath = path.join(process.cwd(), "temp", thumbnailFileName);

      ffmpeg(videoPath)
        .screenshots({
          timestamps: [timeInSeconds],
          filename: thumbnailFileName,
          folder: path.join(process.cwd(), "temp"),
          size: "1280x720",
        })
        .on("end", () => {
          console.log("Thumbnail generated successfully");
          resolve(thumbnailPath);
        })
        .on("error", (err) => {
          console.error("Error generating thumbnail:", err);
          reject(new Error(`Thumbnail generation failed: ${err.message}`));
        });
    });
  }

  /**
   * Get video metadata
   * @param {string} videoPath - Path to video file
   * @returns {Promise<object>} - Video metadata
   */
  async getVideoMetadata(videoPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          return reject(
            new Error(`Failed to read video metadata: ${err.message}`)
          );
        }

        const videoStream = metadata.streams.find(
          (s) => s.codec_type === "video"
        );
        const audioStream = metadata.streams.find(
          (s) => s.codec_type === "audio"
        );

        resolve({
          duration: metadata.format.duration,
          size: metadata.format.size,
          bitrate: metadata.format.bit_rate,
          videoCodec: videoStream?.codec_name,
          width: videoStream?.width,
          height: videoStream?.height,
          fps: videoStream?.r_frame_rate,
          audioCodec: audioStream?.codec_name,
        });
      });
    });
  }

  /**
   * Clean up temporary files
   * @param {string[]} filePaths - Array of file paths to delete
   */
  async cleanupFiles(filePaths) {
    for (const filePath of filePaths) {
      try {
        await fs.unlink(filePath);
        console.log(`Deleted temporary file: ${filePath}`);
      } catch (error) {
        console.error(`Failed to delete file ${filePath}:`, error.message);
      }
    }
  }

  /**
   * Ensure temp directory exists
   */
  async ensureTempDir() {
    const tempDir = path.join(process.cwd(), "temp");
    try {
      await fs.access(tempDir);
    } catch {
      await fs.mkdir(tempDir, { recursive: true });
      console.log("Created temp directory");
    }
  }
}

module.exports = new VideoProcessingService();
