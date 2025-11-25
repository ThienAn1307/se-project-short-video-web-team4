const mongoose = require("mongoose");

const shareSchema = new mongoose.Schema(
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
    platform: {
      type: String,
      enum: [
        "facebook",
        "twitter",
        "instagram",
        "whatsapp",
        "telegram",
        "copy_link",
        "other",
      ],
      default: "other",
    },
  },
  {
    timestamps: true,
    collection: "shares",
  }
);

// Indexes
shareSchema.index({ video_id: 1, created_at: -1 });
shareSchema.index({ user_id: 1, created_at: -1 });

module.exports = mongoose.model("Share", shareSchema);
