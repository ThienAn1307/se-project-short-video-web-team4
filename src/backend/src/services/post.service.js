const Video = require("../models/Video_mongo");
const mongoose = require("mongoose");

const PostService = {
  // CREATE - Tạo bài đăng mới
  async createPost(postData) {
    // Validate required fields
    if (
      !postData.user_id ||
      !postData.category_id ||
      !postData.title ||
      !postData.video_url ||
      !postData.duration
    ) {
      throw new Error(
        "Missing required fields: user_id, category_id, title, video_url, duration"
      );
    }

    // Validate data types
    if (typeof postData.duration !== "number" || postData.duration <= 0) {
      throw new Error("Duration must be a positive number");
    }

    if (postData.title.length > 200) {
      throw new Error("Title must not exceed 200 characters");
    }

    if (postData.description && postData.description.length > 5000) {
      throw new Error("Description must not exceed 5000 characters");
    }

    const newPost = new Video({
      user_id: postData.user_id,
      category_id: postData.category_id,
      title: postData.title.trim(),
      description: postData.description ? postData.description.trim() : "",
      video_url: postData.video_url,
      thumbnail_url: postData.thumbnail_url || null,
      duration: postData.duration,
      is_public: postData.is_public !== undefined ? postData.is_public : true,
      hashtags: postData.hashtags || [],
      music: postData.music || null,
    });

    await newPost.save();
    return newPost;
  },

  // READ - Lấy chi tiết một bài đăng
  async getPostById(postId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    const post = await Video.findById(postId);
    return post;
  },

  // READ - Lấy tất cả bài đăng với phân trang
  async getAllPosts({
    page = 1,
    limit = 10,
    sortBy = "-createdAt",
    category_id = null,
  }) {
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { is_deleted: false };
    if (category_id) {
      filter.category_id = category_id;
    }

    // Parse sortBy parameter (e.g., "-createdAt" or "views_count")
    const sortObj = {};
    if (sortBy.startsWith("-")) {
      sortObj[sortBy.slice(1)] = -1;
    } else {
      sortObj[sortBy] = 1;
    }
    // Thêm _id để đảm bảo sort order ổn định khi có documents cùng giá trị
    sortObj._id = -1;

    const posts = await Video.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(filter);
    const pages = Math.ceil(total / limit);

    return {
      posts,
      page,
      limit,
      total,
      pages,
    };
  },

  // READ - Lấy bài đăng của một user
  async getUserPosts(userId, { page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const posts = await Video.find({ user_id: userId, is_deleted: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments({
      user_id: userId,
      is_deleted: false,
    });
    const pages = Math.ceil(total / limit);

    return {
      posts,
      page,
      limit,
      total,
      pages,
    };
  },

  // UPDATE - Cập nhật bài đăng
  async updatePost(postId, userId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    // Check if post exists and belongs to the user
    const post = await Video.findById(postId);
    if (!post) {
      throw new Error("Post not found");
    }

    if (post.user_id !== userId) {
      throw new Error("You do not have permission to update this post");
    }

    // Validate update fields
    if (updateData.title !== undefined) {
      if (updateData.title.length > 200) {
        throw new Error("Title must not exceed 200 characters");
      }
      updateData.title = updateData.title.trim();
    }

    if (updateData.description !== undefined) {
      if (updateData.description.length > 5000) {
        throw new Error("Description must not exceed 5000 characters");
      }
      updateData.description = updateData.description.trim();
    }

    if (updateData.duration !== undefined) {
      if (typeof updateData.duration !== "number" || updateData.duration <= 0) {
        throw new Error("Duration must be a positive number");
      }
    }

    // Only allow updating specific fields
    const allowedFields = [
      "title",
      "description",
      "thumbnail_url",
      "is_public",
      "hashtags",
      "music",
    ];
    const sanitizedUpdate = {};

    for (const field of allowedFields) {
      if (updateData.hasOwnProperty(field)) {
        sanitizedUpdate[field] = updateData[field];
      }
    }

    const updatedPost = await Video.findByIdAndUpdate(postId, sanitizedUpdate, {
      new: true,
      runValidators: true,
    });

    return updatedPost;
  },

  // DELETE - Xóa bài đăng (soft delete)
  async deletePost(postId, userId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    const post = await Video.findById(postId);
    if (!post) {
      throw new Error("Post not found");
    }

    if (post.user_id !== userId) {
      throw new Error("You do not have permission to delete this post");
    }

    // Soft delete by setting is_deleted to true
    post.is_deleted = true;
    await post.save();

    return post;
  },

  // SEARCH - Tìm kiếm bài đăng theo tiêu đề, hashtag, hoặc từ khóa
  async searchPosts({ keyword = "", hashtag = "", page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;
    const filter = { is_deleted: false };

    // Search by keyword in title or description
    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    // Search by hashtag
    if (hashtag) {
      filter.hashtags = { $in: [hashtag] };
    }

    const posts = await Video.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(filter);
    const pages = Math.ceil(total / limit);

    return {
      posts,
      page,
      limit,
      total,
      pages,
    };
  },

  // Increment views count
  async incrementViews(postId) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    const updatedPost = await Video.findByIdAndUpdate(
      postId,
      { $inc: { views_count: 1 } },
      { new: true }
    );

    if (!updatedPost) {
      throw new Error("Post not found");
    }

    return updatedPost;
  },

  // Get trending posts based on views and recent creation
  async getTrendingPosts({ limit = 10, category_id = null }) {
    const filter = { is_deleted: false };
    if (category_id) {
      filter.category_id = category_id;
    }

    // Sort by views_count descending, then by creation date
    const posts = await Video.find(filter)
      .sort({ views_count: -1, createdAt: -1 })
      .limit(limit);

    return posts;
  },
};

module.exports = PostService;
