const mongoose = require("mongoose");

const searchHistorySchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    search_query: {
      type: String,
      required: true,
      trim: true,
    },
    search_type: {
      type: String,
      enum: ["video", "user", "hashtag", "all"],
      default: "all",
    },
    results_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "search_history",
  }
);

// Indexes
searchHistorySchema.index({ user_id: 1, created_at: -1 });
searchHistorySchema.index({ search_query: 1 });

// TTL index - Tự động xóa sau 90 ngày
searchHistorySchema.index({ created_at: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model("SearchHistory", searchHistorySchema);
