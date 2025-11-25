const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      required: true,
      index: true,
    },
    target_type: {
      type: String,
      enum: ["video", "comment"],
      required: true,
    },
    target_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "likes",
  }
);

// Compound unique index - Một user chỉ like một target một lần
likeSchema.index(
  { user_id: 1, target_type: 1, target_id: 1 },
  { unique: true }
);

// Index để query
likeSchema.index({ target_type: 1, target_id: 1 });

module.exports = mongoose.model("Like", likeSchema);
