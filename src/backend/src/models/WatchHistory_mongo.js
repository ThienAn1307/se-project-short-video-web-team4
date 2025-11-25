const mongoose = require("mongoose");

const watchHistorySchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    video_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    watch_duration: {
      type: Number, // seconds
      default: 0,
    },
    watch_percentage: {
      type: Number, // 0-100
      default: 0,
    },
    is_completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "watch_history",
  }
);

// Indexes
watchHistorySchema.index({ user_id: 1, created_at: -1 });
watchHistorySchema.index({ video_id: 1, created_at: -1 });
watchHistorySchema.index({ user_id: 1, video_id: 1 });

// TTL index - Tự động xóa sau 180 ngày
watchHistorySchema.index({ created_at: 1 }, { expireAfterSeconds: 15552000 });

module.exports = mongoose.model("WatchHistory", watchHistorySchema);
