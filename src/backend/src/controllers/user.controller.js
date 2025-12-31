const UserService = require("../services/user.service");

const UserController = {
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
                data: user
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
                    message: "You can only update your own profile"
                });
            }

            const updatedUser = await UserService.updateUser(id, req.body);

            res.json({
                success: true,
                message: "Profile updated successfully",
                data: updatedUser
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
                    message: "Keyword is required for search"
                });
            }

            const result = await UserService.searchUsers({
                keyword,
                page: parseInt(page),
                limit: parseInt(limit)
            });

            res.json({
                success: true,
                data: result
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
            const isOwnProfile = viewerId && parseInt(viewerId) === parseInt(id);

            const result = await UserService.getUserVideos(id, {
                page: parseInt(page),
                limit: parseInt(limit),
                includePrivate: isOwnProfile // Pass flag to service
            });

            res.json({
                success: true,
                data: result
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
                limit: parseInt(limit)
            });

            res.json({
                success: true,
                data: result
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
                limit: parseInt(limit)
            });

            res.json({
                success: true,
                data: result
            });
        } catch (err) {
            console.error("GET USER FOLLOWING ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    }
};

module.exports = UserController;
