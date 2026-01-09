const express = require("express");
const router = express.Router();
const StudioController = require("../controllers/studio.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Tất cả routes đều yêu cầu authentication
// / GET /api/studio/stats - Lấy thống kê cho studio dashboard
router.get("/studio/stats", authMiddleware, StudioController.getStudioStats);
router.get(
  "/studio/recent-posts",
  authMiddleware,
  StudioController.getRecentPosts
);

// GET /api/studio/recent-comments - Lấy comments gần đây
router.get(
  "/studio/recent-comments",
  authMiddleware,
  StudioController.getRecentComments
);

module.exports = router;
