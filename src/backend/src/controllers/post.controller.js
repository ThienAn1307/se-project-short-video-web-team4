const PostService = require("../services/post.service");

const PostController = {
  // CREATE - Tạo bài đăng mới
  async createPost(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const userId = req.user.id; // Từ JWT token
      const postData = {
        ...req.body,
        user_id: userId,
      };
      const newPost = await PostService.createPost(postData);
      return res.status(201).json({
        message: "Post created successfully",
        data: newPost,
      });
    } catch (err) {
      console.error("CREATE POST ERROR:", err);
      if (err.message.includes("Missing") || err.message.includes("must")) {
        return res.status(400).json({ message: err.message });
      }

      return res.status(500).json({ message: "Internal server error" });
    }
  },

  // READ - Lấy chi tiết một bài đăng
  async getPostById(req, res) {
    try {
      const { postId } = req.params;
      const viewerId = req.user?.id; // Optional - for privacy checking
      const isAdmin = req.admin?.id ? true : false; // Check if request is from admin
      const post = await PostService.getPostById(postId, viewerId, isAdmin);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      return res.status(200).json({
        message: "Post retrieved successfully",
        data: post,
      });
    } catch (err) {
      console.error("GET POST ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // READ - Lấy tất cả bài đăng với phân trang
  async getAllPosts(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = "-createdAt",
        category_id,
      } = req.query;
      const userId = req.user?.id; // Optional - nếu user đã login

      // Debug log
      // console.log(
      //   "🔍 getAllPosts - req.user:",
      //   req.user ? "exists" : "null/undefined"
      // );
      // console.log("🔍 getAllPosts - userId:", userId);

      const posts = await PostService.getAllPosts({
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        category_id: category_id ? parseInt(category_id) : null,
        userId, // Truyền userId để enrich data
      });

      // Debug log enrichment
      // if (posts.posts.length > 0) {
      //   console.log("🔍 First post enrichment:", {
      //     has_is_liked: "is_liked" in posts.posts[0],
      //     has_is_saved: "is_saved" in posts.posts[0],
      //     is_liked_value: posts.posts[0].is_liked,
      //     is_saved_value: posts.posts[0].is_saved,
      //   });
      // }

      return res.status(200).json({
        message: "Posts retrieved successfully",
        data: posts.posts,
        pagination: {
          page: posts.page,
          limit: posts.limit,
          total: posts.total,
          pages: posts.pages,
        },
      });
    } catch (err) {
      console.error("GET ALL POSTS ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // READ - Lấy bài đăng của một user
  async getUserPosts(req, res) {
    try {
      const { username } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const viewerId = req.user?.id; // Optional - for privacy filtering
      const posts = await PostService.getUserPosts(username, {
        page: parseInt(page),
        limit: parseInt(limit),
        viewerId,
      });
      return res.status(200).json({
        message: "User posts retrieved successfully",
        data: posts.posts,
        pagination: {
          page: posts.page,
          limit: posts.limit,
          total: posts.total,
          pages: posts.pages,
        },
      });
    } catch (err) {
      console.error("GET USER POSTS ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // UPDATE - Cập nhật bài đăng
  async updatePost(req, res) {
    try {
      const { postId } = req.params;
      const userId = req.user.id;
      const updateData = req.body;

      const updatedPost = await PostService.updatePost(
        postId,
        userId,
        updateData
      );
      return res.status(200).json({
        message: "Post updated successfully",
        data: updatedPost,
      });
    } catch (err) {
      console.error("UPDATE POST ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // DELETE - Xóa bài đăng
  async deletePost(req, res) {
    try {
      const { postId } = req.params;
      const userId = req.user.id;

      await PostService.deletePost(postId, userId);
      return res.status(200).json({
        message: "Post deleted successfully",
      });
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // SEARCH - Tìm kiếm bài đăng theo tiêu đề, hashtag, hoặc từ khóa
  async searchPosts(req, res) {
    try {
      const { keyword, hashtag, page = 1, limit = 10 } = req.query;

      if (!keyword && !hashtag) {
        return res.status(400).json({
          message: "Please provide keyword or hashtag for search",
        });
      }

      const results = await PostService.searchPosts({
        keyword,
        hashtag,
        page: parseInt(page),
        limit: parseInt(limit),
      });

      return res.status(200).json({
        message: "Posts search results",
        data: results.posts,
        pagination: {
          page: results.page,
          limit: results.limit,
          total: results.total,
          pages: results.pages,
        },
      });
    } catch (err) {
      console.error("SEARCH POSTS ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // Increment views count
  async incrementViews(req, res) {
    try {
      const { postId } = req.params;
      const userId = req.user?.id; // Get userId from auth middleware if available
      const updatedPost = await PostService.incrementViews(postId, userId);
      return res.status(200).json({
        message: "Views count updated",
        data: updatedPost,
      });
    } catch (err) {
      console.error("INCREMENT VIEWS ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },

  // Get trending posts
  async getTrendingPosts(req, res) {
    try {
      const { limit = 10, category_id } = req.query;
      const posts = await PostService.getTrendingPosts({
        limit: parseInt(limit),
        category_id: category_id ? parseInt(category_id) : null,
      });
      return res.status(200).json({
        message: "Trending posts retrieved",
        data: posts,
      });
    } catch (err) {
      console.error("GET TRENDING POSTS ERROR:", err);
      return res.status(400).json({ message: err.message });
    }
  },
};

module.exports = PostController;
