const AdminService = require("../services/admin.service");
const AdminAuthService = require("../services/admin.auth.service");

const AdminController = {
  // POST /api/admin/auth/login - Admin login
  async login(req, res) {
    try {
      const result = await AdminAuthService.login(req.body);
      return res.status(200).json(result);
    } catch (err) {
      console.error("ADMIN LOGIN ERROR:", err);
      return res.status(err.statusCode || 401).json({
        message: err.message || "Login failed",
      });
    }
  },

  // GET /api/admin/auth/me - Get current admin info
  async getCurrentAdmin(req, res) {
    try {
      // req.user được set bởi authMiddleware
      const adminData = await AdminAuthService.verifyAdmin(req.user.id);
      res.json({
        success: true,
        data: adminData,
      });
    } catch (err) {
      console.error("GET CURRENT ADMIN ERROR:", err);
      res.status(err.statusCode || 500).json({
        message: err.message,
      });
    }
  },

  // GET /api/admin/stats - Thống kê dashboard
  async getDashboardStats(req, res) {
    try {
      const { range = "24h" } = req.query;
      const stats = await AdminService.getDashboardStats(range);

      res.json({
        success: true,
        data: stats,
      });
    } catch (err) {
      console.error("GET DASHBOARD STATS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/chart - Lấy dữ liệu biểu đồ
  async getChartData(req, res) {
    try {
      const { range = "7d" } = req.query; // 24h, 7d, 1m
      const chartData = await AdminService.getChartData(range);

      res.json({
        success: true,
        data: chartData,
      });
    } catch (err) {
      console.error("GET CHART DATA ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/posts/latest - Lấy bài đăng mới nhất
  async getLatestPosts(req, res) {
    try {
      const { limit = 4 } = req.query;
      const posts = await AdminService.getLatestPosts(parseInt(limit));

      res.json({
        success: true,
        data: posts,
      });
    } catch (err) {
      console.error("GET LATEST POSTS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/alerts - Lấy cảnh báo ưu tiên
  async getPriorityAlerts(req, res) {
    try {
      const alerts = await AdminService.getPriorityAlerts();

      res.json({
        success: true,
        data: alerts,
      });
    } catch (err) {
      console.error("GET PRIORITY ALERTS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/users - Quản lý users
  async getUsers(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search = "",
        status = "all", // all, active, inactive, verified
      } = req.query;

      const result = await AdminService.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USERS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/admin/users/:id/ban - Khóa user
  async banUser(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = req.user.id; // From JWT middleware

      if (!reason) {
        return res.status(400).json({
          message: "Reason is required for banning a user",
        });
      }

      const result = await AdminService.banUser(id, adminId, reason);

      res.json({
        success: true,
        message: "User banned successfully",
        data: result,
      });
    } catch (err) {
      console.error("BAN USER ERROR:", err);
      res.status(400).json({ message: err.message });
    }
  },

  // POST /api/admin/users/:id/unban - Mở khóa user
  async unbanUser(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;

      const result = await AdminService.unbanUser(id, adminId);

      res.json({
        success: true,
        message: "User unbanned successfully",
        data: result,
      });
    } catch (err) {
      console.error("UNBAN USER ERROR:", err);
      res.status(400).json({ message: err.message });
    }
  },

  // GET /api/admin/posts - Quản lý posts
  async getPosts(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search = "",
        status = "all", // all, public, private, deleted
        sortBy = "-createdAt",
      } = req.query;

      const result = await AdminService.getPosts({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status,
        sortBy,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET POSTS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/posts/:id - Xem chi tiết post (admin có thể xem tất cả)
  async getPostById(req, res) {
    try {
      const { id } = req.params;
      const result = await AdminService.getPostById(id);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET POST BY ID ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // DELETE /api/admin/posts/:id - Xóa post
  async deletePost(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = req.user.id;

      if (!reason) {
        return res.status(400).json({
          message: "Reason is required for deleting a post",
        });
      }

      const result = await AdminService.deletePost(id, adminId, reason);

      res.json({
        success: true,
        message: "Post deleted successfully",
        data: result,
      });
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
      res.status(400).json({ message: err.message });
    }
  },

  // GET /api/admin/reports - Xem báo cáo
  async getReports(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = "all", // all, pending, reviewing, resolved, rejected
        type = "all", // all, video, comment, user
      } = req.query;

      const result = await AdminService.getReports({
        page: parseInt(page),
        limit: parseInt(limit),
        status,
        type,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET REPORTS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/admin/reports/:id - Xử lý report
  async handleReport(req, res) {
    try {
      const { id } = req.params;
      const { status, action } = req.body; // status: reviewing, resolved, rejected
      const adminId = req.user.id;

      if (!status) {
        return res.status(400).json({
          message: "Status is required",
        });
      }

      const result = await AdminService.handleReport(id, adminId, {
        status,
        action,
      });

      res.json({
        success: true,
        message: "Report handled successfully",
        data: result,
      });
    } catch (err) {
      console.error("HANDLE REPORT ERROR:", err);
      res.status(400).json({ message: err.message });
    }
  },
};

module.exports = AdminController;
