import adminAxiosClient from "../utils/adminAxiosClient";

/**
 * Admin Service - API calls cho admin dashboard
 */
export const adminService = {
  /**
   * Dashboard Stats
   * GET /api/admin/stats
   */
  getDashboardStats: async (timeRange = "24h") => {
    try {
      const response = await adminAxiosClient.get(
        `/admin/stats?range=${timeRange}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(error.response.data.message || "Lỗi khi tải thống kê");
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Users List
   * GET /api/admin/users?page=1&limit=20&search=&status=all
   */
  getUsers: async (params = {}) => {
    try {
      const { page = 1, limit = 20, search = "", status = "all" } = params;
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search,
        status,
      });

      const response = await adminAxiosClient.get(
        `/admin/users?${queryParams.toString()}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải danh sách người dùng"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Ban User
   * POST /api/admin/users/:id/ban
   */
  banUser: async (userId, reason) => {
    try {
      const response = await adminAxiosClient.post(
        `/admin/users/${userId}/ban`,
        { reason }
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi khóa người dùng"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Unban User
   * POST /api/admin/users/:id/unban
   */
  unbanUser: async (userId) => {
    try {
      const response = await adminAxiosClient.post(
        `/admin/users/${userId}/unban`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi mở khóa người dùng"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Posts List
   * GET /api/admin/posts?page=1&limit=20&search=&status=all&sortBy=-createdAt
   */
  getPosts: async (params = {}) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = "",
        status = "all",
        sortBy = "-createdAt",
      } = params;
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search,
        status,
        sortBy,
      });

      const response = await adminAxiosClient.get(
        `/admin/posts?${queryParams.toString()}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải danh sách bài viết"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Delete Post
   * DELETE /api/admin/posts/:id
   */
  deletePost: async (postId, reason) => {
    try {
      const response = await adminAxiosClient.delete(`/admin/posts/${postId}`, {
        data: { reason },
      });
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(error.response.data.message || "Lỗi khi xóa bài viết");
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Reports List
   * GET /api/admin/reports?page=1&limit=20&status=all&type=all
   */
  getReports: async (params = {}) => {
    try {
      const { page = 1, limit = 20, status = "all", type = "all" } = params;
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        status,
        type,
      });

      const response = await adminAxiosClient.get(
        `/admin/reports?${queryParams.toString()}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải danh sách báo cáo"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Handle Report
   * PUT /api/admin/reports/:id
   */
  handleReport: async (reportId, data) => {
    try {
      const response = await adminAxiosClient.put(
        `/admin/reports/${reportId}`,
        data
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(error.response.data.message || "Lỗi khi xử lý báo cáo");
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Chart Data
   * GET /api/admin/chart?range=7d
   */
  getChartData: async (range = "7d") => {
    try {
      const response = await adminAxiosClient.get(
        `/admin/chart?range=${range}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải dữ liệu biểu đồ"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Latest Posts
   * GET /api/admin/posts/latest?limit=4
   */
  getLatestPosts: async (limit = 4) => {
    try {
      const response = await adminAxiosClient.get(
        `/admin/posts/latest?limit=${limit}`
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải bài đăng mới nhất"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },

  /**
   * Get Priority Alerts
   * GET /api/admin/alerts
   */
  getPriorityAlerts: async () => {
    try {
      const response = await adminAxiosClient.get(`/admin/alerts`);
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(
          error.response.data.message || "Lỗi khi tải cảnh báo ưu tiên"
        );
      }
      throw new Error("Lỗi kết nối đến server");
    }
  },
};

export default adminService;
