const mongoose = require("mongoose");

const videoAssetSchema = new mongoose.Schema(
  {
    video_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    quality: {
      type: String,
      enum: ["360p", "480p", "720p", "1080p", "1440p", "4k"],
      required: true,
    },
    resolution: {
      width: {
        type: Number,
        required: true,
      },
      height: {
        type: Number,
        required: true,
      },
    },
    file_url: {
      type: String,
      required: true,
    },
    file_size: {
      type: Number, // bytes
      required: true,
    },
    bitrate: {
      type: Number, // kbps
    },
    codec: {
      type: String,
      default: "h264",
    },
    format: {
      type: String,
      enum: ["mp4", "webm", "hls", "dash"],
      default: "mp4",
    },
    processing_status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
    collection: "video_assets",
  }
);

// Indexes
videoAssetSchema.index({ video_id: 1, quality: 1 }, { unique: true });
videoAssetSchema.index({ processing_status: 1 });

module.exports = mongoose.model("VideoAsset", videoAssetSchema);
