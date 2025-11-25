const mongoose = require("mongoose");

const hashtagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    usage_count: {
      type: Number,
      default: 1,
    },
    trending_score: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "hashtags",
  }
);

// Indexes
hashtagSchema.index({ trending_score: -1 });
hashtagSchema.index({ usage_count: -1 });

module.exports = mongoose.model("Hashtag", hashtagSchema);
