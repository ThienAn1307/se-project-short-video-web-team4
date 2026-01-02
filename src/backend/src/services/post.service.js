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
      images: postData.images || [],
      duration: postData.duration,
      privacy: postData.privacy || "public",
      hashtags: postData.hashtags || [],
      music: postData.music || null,
    });

    await newPost.save();
    return newPost;
  },

  // READ - Lấy chi tiết một bài đăng
  async getPostById(postId, viewerId = null) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    const post = await Video.findById(postId);
    if (!post) {
      return null;
    }

    // Check privacy permissions
    if (post.privacy === "private") {
      // Only owner can view private videos
      if (!viewerId || post.user_id !== parseInt(viewerId)) {
        throw new Error("You don't have permission to view this video");
      }
    } else if (post.privacy === "followers") {
      // Only followers and owner can view
      if (!viewerId) {
        throw new Error("You must be logged in to view this video");
      }
      if (post.user_id !== parseInt(viewerId)) {
        const Follow = require("../models/Follow_mysql");
        const isFollowing = await Follow.findOne({
          where: {
            follower_id: parseInt(viewerId),
            following_id: post.user_id,
          },
        });
        if (!isFollowing) {
          throw new Error("You must follow this user to view this video");
        }
      }
    }
    // public videos can be viewed by anyone

    return post;
  },

  // READ - Lấy tất cả bài đăng với phân trang
  async getAllPosts({
    page = 1,
    limit = 10,
    sortBy = "-createdAt",
    category_id = null,
    userId = null, // Optional - để enrich data với is_liked và is_following
  }) {
    const skip = (page - 1) * limit;

    // Build filter based on privacy
    const filter = { is_deleted: false };

    if (userId) {
      // Logged in users can see: public, their own videos, and followers-only from users they follow
      const Follow = require("../models/Follow_mysql");
      const followingList = await Follow.findAll({
        where: { follower_id: parseInt(userId) },
        attributes: ["following_id"],
      });
      const followingIds = followingList.map((f) => f.following_id);

      filter.$or = [
        { privacy: "public" },
        { user_id: parseInt(userId) }, // Own videos
        { privacy: "followers", user_id: { $in: followingIds } }, // Followers-only from followed users
      ];
    } else {
      // Not logged in - only public videos
      filter.privacy = "public";
    }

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

    // Enrich videos với is_liked và is_following nếu có userId
    let enrichedPosts = posts;
    if (userId) {
      const Like = require("../models/Like_mongo");
      const Follow = require("../models/Follow_mysql");

      // Lấy tất cả video IDs
      const videoIds = posts.map((p) => p._id.toString());

      // Batch check likes - lấy tất cả likes của user cho các videos này
      const userLikes = await Like.find({
        user_id: parseInt(userId),
        target_type: "video",
        target_id: { $in: videoIds },
      });
      const likedVideoIds = new Set(
        userLikes.map((like) => like.target_id.toString())
      );

      // Batch check follows - lấy tất cả users mà current user đang follow
      const authorIds = [...new Set(posts.map((p) => p.user_id))];
      const userFollows = await Follow.findAll({
        where: {
          follower_id: userId,
          following_id: authorIds,
        },
        attributes: ["following_id"],
      });
      const followingUserIds = new Set(userFollows.map((f) => f.following_id));

      // Enrich mỗi post với is_liked và is_following
      enrichedPosts = posts.map((post) => {
        const postObj = post.toObject ? post.toObject() : post;
        return {
          ...postObj,
          is_liked: likedVideoIds.has(post._id.toString()),
          is_following: followingUserIds.has(post.user_id),
        };
      });
    }

    return {
      posts: enrichedPosts,
      page,
      limit,
      total,
      pages,
    };
  },

  // READ - Lấy bài đăng của một user
  async getUserPosts(userId, { page = 1, limit = 10, viewerId = null }) {
    const skip = (page - 1) * limit;

    // Build filter based on privacy
    const filter = { user_id: userId, is_deleted: false };

    if (viewerId && parseInt(viewerId) === parseInt(userId)) {
      // Viewing own profile - show all videos
    } else if (viewerId) {
      // Viewing another user's profile - show public and followers-only if following
      const Follow = require("../models/Follow_mysql");
      const isFollowing = await Follow.findOne({
        where: {
          follower_id: parseInt(viewerId),
          following_id: parseInt(userId),
        },
      });

      if (isFollowing) {
        filter.$or = [{ privacy: "public" }, { privacy: "followers" }];
      } else {
        filter.privacy = "public";
      }
    } else {
      // Not logged in - only public videos
      filter.privacy = "public";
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

    // Check if user is trying to edit title or description
    const isEditingContent =
      updateData.title !== undefined || updateData.description !== undefined;

    if (isEditingContent) {
      // Check edit limit (max 3 times for title/description)
      if (post.edit_count >= 3) {
        throw new Error(
          "You have reached the maximum number of edits (3) for title and description"
        );
      }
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
      "privacy",
      "hashtags",
      "music",
    ];
    const sanitizedUpdate = {};

    for (const field of allowedFields) {
      if (updateData.hasOwnProperty(field)) {
        sanitizedUpdate[field] = updateData[field];
      }
    }

    // Increment edit count if title or description was changed
    if (isEditingContent) {
      sanitizedUpdate.edit_count = post.edit_count + 1;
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
