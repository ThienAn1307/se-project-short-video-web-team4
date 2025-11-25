const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      maxlength: 100,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    videos: [
      {
        video_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Video",
        },
        added_at: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    is_public: {
      type: Boolean,
      default: false,
    },
    thumbnail_url: {
      type: String,
    },
  },
  {
    timestamps: true,
    collection: "playlists",
  }
);

// Indexes
playlistSchema.index({ user_id: 1, created_at: -1 });

module.exports = mongoose.model("Playlist", playlistSchema);
