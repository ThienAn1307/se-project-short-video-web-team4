const express = require("express");
const router = express.Router();

const PostController = require("../controllers/post.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Public routes (không cần auth)
// Lấy tất cả bài đăng - sử dụng optionalAuth để enrich data nếu user đã login
router.get("/", authMiddleware.optionalAuth, PostController.getAllPosts);

// Tìm kiếm bài đăng - Phải đứng trước /:postId
router.get("/search/posts", PostController.searchPosts);

// Lấy trending posts - Phải đứng trước /:postId
router.get("/trending/posts", PostController.getTrendingPosts);

// Lấy bài đăng của một user - Phải đứng trước /:postId
router.get("/user/:username", authMiddleware.optionalAuth, PostController.getUserPosts);

// Lấy chi tiết một bài đăng - Phải đứng sau các route có path cụ thể
router.get("/:postId", authMiddleware.optionalAuth, PostController.getPostById);

// Protected routes (cần auth)
// Tạo bài đăng mới
router.post("/", authMiddleware, PostController.createPost);

// Cập nhật bài đăng
router.put("/:postId", authMiddleware, PostController.updatePost);

// Xóa bài đăng
router.delete("/:postId", authMiddleware, PostController.deletePost);

// Tăng lượt xem
router.post("/:postId/views", PostController.incrementViews);

module.exports = router;
