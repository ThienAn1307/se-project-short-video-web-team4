const express = require("express");
const router = express.Router();
const AdminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Admin authentication routes (không cần auth middleware)
router.post("/admin/auth/login", AdminController.login);

// Admin protected routes (cần auth middleware)
// GET /api/admin/auth/me - Get current admin info
router.get("/admin/auth/me", authMiddleware, AdminController.getCurrentAdmin);

// Tất cả admin routes đều cần authentication
// Trong production, nên thêm middleware kiểm tra role admin

// GET /api/admin/stats - Thống kê dashboard
router.get("/admin/stats", authMiddleware, AdminController.getDashboardStats);

// GET /api/admin/chart - Dữ liệu biểu đồ
router.get("/admin/chart", authMiddleware, AdminController.getChartData);

// GET /api/admin/posts/latest - Bài đăng mới nhất
router.get(
  "/admin/posts/latest",
  authMiddleware,
  AdminController.getLatestPosts
);

// GET /api/admin/alerts - Cảnh báo ưu tiên
router.get("/admin/alerts", authMiddleware, AdminController.getPriorityAlerts);

// GET /api/admin/users - Quản lý users
router.get("/admin/users", authMiddleware, AdminController.getUsers);

// POST /api/admin/users/:id/ban - Khóa user
router.post("/admin/users/:id/ban", authMiddleware, AdminController.banUser);

// POST /api/admin/users/:id/unban - Mở khóa user (bonus endpoint)
router.post(
  "/admin/users/:id/unban",
  authMiddleware,
  AdminController.unbanUser
);

// GET /api/admin/posts - Quản lý posts
router.get("/admin/posts", authMiddleware, AdminController.getPosts);

// GET /api/admin/posts/:id - Xem chi tiết post (admin có thể xem tất cả)
router.get("/admin/posts/:id", authMiddleware, AdminController.getPostById);

// DELETE /api/admin/posts/:id - Xóa post
router.delete("/admin/posts/:id", authMiddleware, AdminController.deletePost);

// GET /api/admin/reports - Xem báo cáo
router.get("/admin/reports", authMiddleware, AdminController.getReports);

// PUT /api/admin/reports/:id - Xử lý report
router.put("/admin/reports/:id", authMiddleware, AdminController.handleReport);

module.exports = router;
