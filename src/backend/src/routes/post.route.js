const express = require("express");
const router = express.Router();

const PostController = require("../controllers/post.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Public routes (không cần auth)
// Lấy tất cả bài đăng - sử dụng optionalAuth để enrich data nếu user đã login
router.get("/", authMiddleware.optionalAuth, PostController.getAllPosts);

// Lấy chi tiết một bài đăng
router.get("/:postId", PostController.getPostById);

// Lấy bài đăng của một user
router.get("/user/:userId", PostController.getUserPosts);

// Tìm kiếm bài đăng
router.get("/search/posts", PostController.searchPosts);

// Lấy trending posts
router.get("/trending/posts", PostController.getTrendingPosts);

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
