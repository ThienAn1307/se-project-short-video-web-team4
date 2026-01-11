const UserService = require("../services/user.service");

const UserController = {
  // POST /api/users/history
  async updateWatchHistory(req, res) {
    try {
        const userId = req.user.id; // Lấy từ token
        const { videoId, duration, percentage } = req.body;

        await UserService.updateWatchHistory(userId, videoId, duration, percentage);
        
        res.json({ success: true, message: "History updated" });
    } catch (err) {
        console.error("UPDATE HISTORY ERROR:", err);
        res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/me/history
  async getMyWatchHistory(req, res) {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 20 } = req.query;

        const result = await UserService.getWatchHistory(userId, { 
            page: parseInt(page), 
            limit: parseInt(limit) 
        });

        res.json({ success: true, data: result });
    } catch (err) {
        console.error("GET HISTORY ERROR:", err);
        res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id - Xem profile user
  async getUserProfile(req, res) {
    try {
      const { id } = req.params;
      const user = await UserService.getUserById(id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (err) {
      console.error("GET USER PROFILE ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/users/:id - Cập nhật profile
  async updateUserProfile(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id; // From JWT middleware

      // Check if user is updating their own profile
      if (parseInt(id) !== userId) {
        return res.status(403).json({
          message: "You can only update your own profile",
        });
      }

      const updatedUser = await UserService.updateUser(id, req.body);

      res.json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser,
      });
    } catch (err) {
      console.error("UPDATE USER PROFILE ERROR:", err);
      res.status(400).json({ message: err.message });
    }
  },

  // GET /api/users/search - Tìm kiếm user
  async searchUsers(req, res) {
    try {
      const { keyword, page = 1, limit = 10 } = req.query;

      if (!keyword) {
        return res.status(400).json({
          message: "Keyword is required for search",
        });
      }

      const result = await UserService.searchUsers({
        keyword,
        page: parseInt(page),
        limit: parseInt(limit),
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("SEARCH USERS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/videos - Lấy videos của user
  async getUserVideos(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 10 } = req.query;

      // Check if viewing own profile (from auth middleware)
      const viewerId = req.user?.id; // undefined if not authenticated

      const result = await UserService.getUserVideos(id, {
        page: parseInt(page),
        limit: parseInt(limit),
        viewerId, // Pass viewerId for privacy filtering
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USER VIDEOS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/followers - Danh sách followers
  async getUserFollowers(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const result = await UserService.getUserFollowers(id, {
        page: parseInt(page),
        limit: parseInt(limit),
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USER FOLLOWERS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/following - Danh sách following
  async getUserFollowing(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const result = await UserService.getUserFollowing(id, {
        page: parseInt(page),
        limit: parseInt(limit),
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USER FOLLOWING ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/liked-videos - Danh sách videos mà user đã like
  async getUserLikedVideos(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const result = await UserService.getUserLikedVideos(id, {
        page: parseInt(page),
        limit: parseInt(limit),
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USER LIKED VIDEOS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  async getUserSavedVideos(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const result = await UserService.getUserSavedVideos(id, {
        page: parseInt(page),
        limit: parseInt(limit),
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error("GET USER SAVED VIDEOS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  async followUser(req, res) {
    try {
      const { id: targetUserId } = req.params; // ID người mình muốn follow
      const currentUserId = req.user.id;       // ID của mình (người đang bấm nút)

      // Kiểm tra không cho tự follow chính mình
      if (currentUserId.toString() === targetUserId.toString()) {
        return res.status(400).json({ message: "You cannot follow yourself" });
      }

      // Gọi service để xử lý logic follow (tương tác database)
      const result = await UserService.followUser(currentUserId, targetUserId, req.app);

      res.json({
        success: true,
        message: result.isFollowing ? "Followed successfully" : "Unfollowed successfully",
        data: result // Trả về trạng thái mới (đang follow hay không)
      });
    } catch (err) {
      console.error("FOLLOW USER ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  async checkFollowStatus(req, res) {
    try {
      const { id: targetUserId } = req.params;
      const currentUserId = req.user.id;

      if (currentUserId.toString() === targetUserId.toString()) {
        return res.json({
          success: true,
          data: { isFollowing: false }, // Cannot follow yourself
        });
      }

      const isFollowing = await UserService.checkFollowStatus(
        currentUserId,
        targetUserId
      );

      res.json({
        success: true,
        data: { isFollowing },
      });
    } catch (err) {
      console.error("CHECK FOLLOW STATUS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/users/:id/block - Block hoặc Unblock user
  async blockUser(req, res) {
    try {
      const { id: targetUserId } = req.params;
      const currentUserId = req.user.id;

      // Kiểm tra không cho tự block chính mình
      if (currentUserId.toString() === targetUserId.toString()) {
        return res.status(400).json({ message: "You cannot block yourself" });
      }

      const result = await UserService.blockUser(currentUserId, targetUserId);

      res.json({
        success: true,
        message: result.isBlocked ? "Blocked successfully" : "Unblocked successfully",
        data: result,
      });
    } catch (err) {
      console.error("BLOCK USER ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/block/check - Kiểm tra trạng thái block
  async checkBlockStatus(req, res) {
    try {
      const { id: targetUserId } = req.params;
      const currentUserId = req.user.id;

      if (currentUserId.toString() === targetUserId.toString()) {
        return res.json({
          success: true,
          data: { isBlocked: false },
        });
      }

      const isBlocked = await UserService.checkBlockStatus(
        currentUserId,
        targetUserId
      );

      res.json({
        success: true,
        data: { isBlocked },
      });
    } catch (err) {
      console.error("CHECK BLOCK STATUS ERROR:", err);
      res.status(500).json({ message: err.message });
    }
  },
};

module.exports = UserController;
