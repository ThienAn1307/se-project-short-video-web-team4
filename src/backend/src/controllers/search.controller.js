const SearchService = require("../services/search.service");

const SearchController = {
    // GET /api/search?q=keyword&type=all&page=1&limit=10
    async search(req, res) {
        try {
            const { q, type = "all", page = 1, limit = 10 } = req.query;

            if (!q || q.trim() === "") {
                return res.status(400).json({
                    message: "Search query is required",
                });
            }

            const userId = req.user?.id || null;

            const results = await SearchService.unifiedSearch(q, userId, {
                type,
                page: parseInt(page),
                limit: parseInt(limit),
            });

            res.json({
                success: true,
                data: results,
            });
        } catch (err) {
            console.error("SEARCH ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },

    // GET /api/discover/trending?limit=20&category_id=1
    async getTrending(req, res) {
        try {
            const { limit = 20, category_id } = req.query;
            const userId = req.user?.id || null;

            const videos = await SearchService.getTrendingVideos({
                limit: parseInt(limit),
                category_id: category_id ? parseInt(category_id) : null,
                userId,
            });

            res.json({
                success: true,
                data: videos,
            });
        } catch (err) {
            console.error("GET TRENDING ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },

    // GET /api/discover/for-you?limit=20
    async getForYou(req, res) {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    message: "Authentication required for personalized recommendations",
                });
            }

            const { limit = 20 } = req.query;

            const videos = await SearchService.getForYouVideos(userId, {
                limit: parseInt(limit),
            });

            res.json({
                success: true,
                data: videos,
            });
        } catch (err) {
            console.error("GET FOR YOU ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },
    
    // GET /api/discover/following?limit=20&page=1
    async getFollowing(req, res) {
        try {
            const userId = req.user?.id;
            
            if (!userId) {
                return res.status(401).json({
                    message: "Authentication required to view following feed",
                });
            }
            
            const { limit = 20, page = 1 } = req.query;
            
            const videos = await SearchService.getFollowingVideos(userId, {
                limit: parseInt(limit),
                page: parseInt(page),
            });
            
            res.json({
                success: true,
                data: videos,
            });
        } catch (err) {
            console.error("GET FOLLOWING ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },
    
    // GET /api/discover/friends?limit=20&page=1
    async getFriends(req, res) {
        try {
            const userId = req.user?.id;
            
            if (!userId) {
                return res.status(401).json({
                    message: "Authentication required to view friends feed",
                });
            }
            
            const { limit = 20, page = 1 } = req.query;
            
            const videos = await SearchService.getFriendsVideos(userId, {
                limit: parseInt(limit),
                page: parseInt(page),
            });
            
            res.json({
                success: true,
                data: videos,
            });
        } catch (err) {
            console.error("GET FRIENDS ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },
};

module.exports = SearchController;