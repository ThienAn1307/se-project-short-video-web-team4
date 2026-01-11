const express = require("express");
const router = express.Router();
const UserController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// GET /api/users/me/history - Xem lịch sử của chính mình (Protected)
router.get("/users/me/history", authMiddleware, UserController.getMyWatchHistory);

// POST /api/users/history - Lưu lịch sử xem (Protected)
router.post("/users/history", authMiddleware, UserController.updateWatchHistory);

// GET /api/users/search - Tìm kiếm user (Public)
router.get("/users/search", UserController.searchUsers);

// GET /api/users/:id - Xem profile user (Public)
router.get("/users/:id", UserController.getUserProfile);

// PUT /api/users/:id - Cập nhật profile (Protected)
router.put("/users/:id", authMiddleware, UserController.updateUserProfile);

// GET /api/users/:id/videos - Lấy videos của user (Public, but optionalAuth để check quyền)
router.get(
  "/users/:id/videos",
  authMiddleware.optionalAuth,
  UserController.getUserVideos
);

// GET /api/users/:id/followers - Danh sách followers (Public)
router.get("/users/:id/followers", UserController.getUserFollowers);

// GET /api/users/:id/following - Danh sách following (Public)
router.get("/users/:id/following", UserController.getUserFollowing);

// GET /api/users/:id/liked-videos - Danh sách videos đã like (Public)
router.get("/users/:id/liked-videos", UserController.getUserLikedVideos);

// GET /api/users/:id/saved-videos - Danh sách videos đã save vào playlist (Public)
router.get("/users/:id/saved-videos", UserController.getUserSavedVideos);

// POST /api/users/:id/follow - Theo dõi hoặc Hủy theo dõi user
router.post(
  "/users/:id/follow", 
  authMiddleware, // Bắt buộc phải đăng nhập mới được follow
  UserController.followUser 
);

// GET /api/users/:id/following/check - Kiểm tra trạng thái follow
router.get(
  "/users/:id/following/check",
  authMiddleware,
  UserController.checkFollowStatus
);

// POST /api/users/:id/block - Block hoặc Unblock user
router.post(
  "/users/:id/block",
  authMiddleware,
  UserController.blockUser
);

// GET /api/users/:id/block/check - Kiểm tra trạng thái block
router.get(
  "/users/:id/block/check",
  authMiddleware,
  UserController.checkBlockStatus
);

module.exports = router;
