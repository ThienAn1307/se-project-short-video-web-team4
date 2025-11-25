const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    video_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    likes_count: {
      type: Number,
      default: 0,
    },
    replies_count: {
      type: Number,
      default: 0,
    },
    is_deleted: {
      type: Boolean,
      default: false,
    },
    mentioned_users: [
      {
        type: Number,
      },
    ],
  },
  {
    timestamps: true,
    collection: "comments",
  }
);

// Indexes
commentSchema.index({ video_id: 1, created_at: -1 });
commentSchema.index({ parent_id: 1, created_at: 1 });
commentSchema.index({ user_id: 1, created_at: -1 });

module.exports = mongoose.model("Comment", commentSchema);
