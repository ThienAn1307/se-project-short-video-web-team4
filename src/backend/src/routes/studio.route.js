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

// GET /api/studio/posts - Lấy tất cả bài đăng với filtering và search
router.get(
  "/studio/posts",
  authMiddleware,
  StudioController.getPosts
);

// GET /api/studio/comments - Lấy tất cả comments với filtering và search
router.get(
  "/studio/comments",
  authMiddleware,
  StudioController.getComments
);

module.exports = router;
