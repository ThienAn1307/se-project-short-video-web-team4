const StudioService = require("../services/studio.service");

const StudioController = {
  // GET /api/studio/stats - Lấy thống kê cho studio dashboard
  async getStudioStats(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const { days = 7 } = req.query;

      const stats = await StudioService.getStudioStats(
        userId,
        parseInt(days)
      );

      res.json({
        success: true,
        data: stats,
      });
    } catch (err) {
      console.error("GET STUDIO STATS ERROR:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  // GET /api/studio/recent-posts - Lấy bài đăng gần đây
  async getRecentPosts(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const { limit = 10 } = req.query;

      const posts = await StudioService.getRecentPosts(
        userId,
        parseInt(limit)
      );

      res.json({
        success: true,
        data: posts,
      });
    } catch (err) {
      console.error("GET RECENT POSTS ERROR:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  // GET /api/studio/recent-comments - Lấy comments gần đây
  async getRecentComments(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const { limit = 10 } = req.query;

      const comments = await StudioService.getRecentComments(
        userId,
        parseInt(limit)
      );

      res.json({
        success: true,
        data: comments,
      });
    } catch (err) {
      console.error("GET RECENT COMMENTS ERROR:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  // GET /api/studio/posts - Lấy tất cả bài đăng với filtering, search và pagination
  async getPosts(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const {
        page = 1,
        limit = 20,
        status, // 'published', 'draft', 'scheduled'
        privacy, // 'public', 'followers', 'private'
        search = '',
        sortBy = 'createdAt', // 'createdAt', 'views', 'likes'
        sortOrder = 'desc', // 'asc', 'desc'
      } = req.query;

      const result = await StudioService.getPosts(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        status,
        privacy,
        search,
        sortBy,
        sortOrder,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET STUDIO POSTS ERROR:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },
  
  // GET /api/studio/comments - Lấy tất cả comments với filtering và search
  async getComments(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const {
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'createdAt', // 'createdAt', 'followerCount'
        sortOrder = 'desc', // 'asc', 'desc'
        minFollowers = null, // Lọc theo số followers tối thiểu
      } = req.query;

      const result = await StudioService.getComments(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        sortBy,
        sortOrder,
        minFollowers: minFollowers ? parseInt(minFollowers) : null,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET STUDIO COMMENTS ERROR:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },
};

module.exports = StudioController;
