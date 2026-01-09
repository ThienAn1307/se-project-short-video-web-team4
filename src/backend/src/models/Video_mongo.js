const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    category_id: {
      type: Number,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 5000,
    },
    video_url: {
      type: String,
      required: true,
    },
    thumbnail_url: {
      type: String,
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        public_id: String,
        width: Number,
        height: Number,
      },
    ],
    duration: {
      type: Number, // seconds
      required: true,
    },
    views_count: {
      type: Number,
      default: 0,
      index: true,
    },
    likes_count: {
      type: Number,
      default: 0,
    },
    comments_count: {
      type: Number,
      default: 0,
    },
    shares_count: {
      type: Number,
      default: 0,
    },
    saves_count: {
      type: Number,
      default: 0,
    },
    privacy: {
      type: String,
      enum: ["public", "followers", "private"],
      default: "public",
    },
    edit_count: {
      type: Number,
      default: 0,
      min: 0,
    },
    is_deleted: {
      type: Boolean,
      default: false,
    },
    hashtags: [
      {
        type: String,
        trim: true,
      },
    ],
    music: {
      title: String,
      artist: String,
      url: String,
    },
    // Scheduled post fields
    scheduled_at: {
      type: Date,
      default: null,
      index: true, // For querying scheduled posts
    },
    is_published: {
      type: Boolean,
      default: true, // true = published immediately, false = scheduled
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "videos",
  }
);

// Indexes
videoSchema.index({ user_id: 1, created_at: -1 });
videoSchema.index({ category_id: 1, views_count: -1 });
videoSchema.index({ hashtags: 1 });
videoSchema.index({ created_at: -1 });

module.exports = mongoose.model("Video", videoSchema);
