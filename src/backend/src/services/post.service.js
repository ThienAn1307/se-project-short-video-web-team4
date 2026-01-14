const Video = require("../models/Video_mongo");
const User = require("../models/User_mysql");
const mongoose = require("mongoose");

const PostService = {
  // CREATE - Tạo bài đăng mới
  async createPost(postData) {
    // Validate required fields
    const requiredFields = [
      "user_id",
      "category_id",
      "title",
      "video_url",
      "duration",
    ];
    for (const field of requiredFields) {
      if (!postData[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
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

    // Handle scheduled posts
    let isPublished = true;
    let scheduledAt = null;

    if (postData.scheduled_at) {
      const scheduledDate = new Date(postData.scheduled_at);
      const now = new Date();

      // Validate scheduled date is in the future
      if (scheduledDate <= now) {
        throw new Error("Scheduled date must be in the future");
      }

      // Set as unpublished and save scheduled date
      isPublished = false;
      scheduledAt = scheduledDate;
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
      is_published: isPublished,
      scheduled_at: scheduledAt,
    });

    await newPost.save();
    return newPost;
  },

  // READ - Lấy chi tiết một bài đăng
  async getPostById(postId, viewerId = null, isAdmin = false) {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Invalid post ID");
    }

    const post = await Video.findById(postId).lean();
    if (!post) {
      return null;
    }

    // Admin can view all posts - bypass privacy check
    if (!isAdmin) {
      // Check privacy permissions for normal users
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
    }
    // public videos can be viewed by anyone

    // Enrich with user info
    const User = require("../models/User_mysql");
    const user = await User.findByPk(post.user_id, {
      attributes: ["user_id", "username", "display_name", "avatar_url"],
    });

    // Enrich with likes, comments, shares count
    const Like = require("../models/Like_mongo");
    const Comment = require("../models/Comment_mongo");

    const [likesCount, commentsCount] = await Promise.all([
      Like.countDocuments({
        target_type: "video",
        target_id: post._id,
      }),
      Comment.countDocuments({
        video_id: post._id,
        parent_id: null,
        is_deleted: false,
      }),
    ]);

    // Check if viewer has liked or saved this post
    let isLiked = false;
    let isSaved = false;

    if (viewerId) {
      const [likeStatus, savedStatus] = await Promise.all([
        Like.findOne({
          target_type: "video",
          target_id: post._id,
          user_id: parseInt(viewerId),
        }),
        require("../models/Playlist_mongo").findOne({
          user_id: parseInt(viewerId),
          name: "Saved",
          videos: post._id,
        }),
      ]);

      isLiked = !!likeStatus;
      isSaved = !!savedStatus;
    }

    return {
      ...post,
      user: user
        ? {
            id: user.user_id,
            username: user.username,
            full_name: user.display_name,
            avatar: user.avatar_url,
          }
        : null,
      likes_count: likesCount,
      comments_count: commentsCount,
      shares_count: post.shares_count || 0,
      is_liked: isLiked,
      is_saved: isSaved,
    };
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
    const filter = {
      is_deleted: false,
      is_published: true, // Only show published posts
    };

    let blockedUserIds = [];
    if (userId) {
      // Filter out blocked users first
      const Block = require("../models/Block_mysql");
      const blocks = await Block.findAll({
        where: {
          [require("sequelize").Op.or]: [
            { blocker_id: userId },
            { blocked_id: userId },
          ],
        },
        attributes: ["blocker_id", "blocked_id"],
        raw: true,
      });

      const blockedUserIdsSet = new Set();
      blocks.forEach((block) => {
        if (block.blocker_id === userId) {
          blockedUserIdsSet.add(block.blocked_id);
        } else {
          blockedUserIdsSet.add(block.blocker_id);
        }
      });
      blockedUserIds = Array.from(blockedUserIdsSet);

      // Logged in users can see: public, their own videos, and followers-only from users they follow
      const Follow = require("../models/Follow_mysql");
      const followingList = await Follow.findAll({
        where: { follower_id: parseInt(userId) },
        attributes: ["following_id"],
      });
      const followingIds = followingList.map((f) => f.following_id);

      // Build $or conditions
      const orConditions = [
        { privacy: "public" },
        { user_id: parseInt(userId) }, // Own videos
        { privacy: "followers", user_id: { $in: followingIds } }, // Followers-only from followed users
      ];

      filter.$or = orConditions;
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

    let posts = await Video.find(filter).sort(sortObj).skip(skip).limit(limit);

    // Filter out blocked users from results (post-query filtering)
    if (blockedUserIds.length > 0) {
      posts = posts.filter((post) => !blockedUserIds.includes(post.user_id));
    }

    // Filter out videos from private accounts that viewer doesn't follow
    const User = require("../models/User_mysql");
    const Follow = require("../models/Follow_mysql");

    const authorIds = [...new Set(posts.map((p) => p.user_id))];
    const authors = await User.findAll({
      where: { user_id: authorIds },
      attributes: ["user_id", "is_private"],
    });

    const privateAuthorIds = authors
      .filter((author) => author.is_private)
      .map((author) => author.user_id);

    let filteredPosts = posts;
    if (privateAuthorIds.length > 0) {
      if (userId) {
        // Check which private accounts the viewer follows
        const followingPrivateAccounts = await Follow.findAll({
          where: {
            follower_id: parseInt(userId),
            following_id: privateAuthorIds,
          },
          attributes: ["following_id"],
        });
        const followedPrivateIds = followingPrivateAccounts.map(
          (f) => f.following_id
        );

        // Filter: remove videos from private accounts that user doesn't follow (and isn't the owner)
        filteredPosts = posts.filter((post) => {
          if (privateAuthorIds.includes(post.user_id)) {
            return (
              post.user_id === parseInt(userId) ||
              followedPrivateIds.includes(post.user_id)
            );
          }
          return true; // Keep videos from public accounts
        });
      } else {
        // Not logged in - remove all videos from private accounts
        filteredPosts = posts.filter(
          (post) => !privateAuthorIds.includes(post.user_id)
        );
      }
    }

    const total = await Video.countDocuments(filter);
    const pages = Math.ceil(total / limit);

    // Enrich videos với is_liked, is_following, và is_saved nếu có userId
    let enrichedPosts = filteredPosts;
    if (userId) {
      const Like = require("../models/Like_mongo");
      const Playlist = require("../models/Playlist_mongo");

      // Lấy tất cả video IDs
      const videoIds = filteredPosts.map((p) => p._id);

      // Batch check likes - lấy tất cả likes của user cho các videos này
      const userLikes = await Like.find({
        user_id: parseInt(userId),
        target_type: "video",
        target_id: { $in: videoIds }, // videoIds là array of ObjectId
      });
      const likedVideoIds = new Set(
        userLikes.map((like) => like.target_id.toString())
      );

      // Batch check follows - lấy tất cả users mà current user đang follow
      const authorIdsForFollow = [
        ...new Set(filteredPosts.map((p) => p.user_id)),
      ];
      const userFollows = await Follow.findAll({
        where: {
          follower_id: userId,
          following_id: authorIdsForFollow,
        },
        attributes: ["following_id"],
      });
      const followingUserIds = new Set(userFollows.map((f) => f.following_id));

      // Batch check saved - lấy tất cả playlists của user và check video nào đã được save
      const userPlaylists = await Playlist.find({
        user_id: parseInt(userId),
      }).select("videos.video_id");

      const savedVideoIds = new Set();
      userPlaylists.forEach((playlist) => {
        playlist.videos.forEach((video) => {
          savedVideoIds.add(video.video_id.toString());
        });
      });

      // Enrich mỗi post với is_liked, is_following, is_saved, và saves_count (from document)
      enrichedPosts = filteredPosts.map((post) => {
        const postObj = post.toObject ? post.toObject() : post;
        return {
          ...postObj,
          is_liked: likedVideoIds.has(post._id.toString()),
          is_following: followingUserIds.has(post.user_id),
          is_saved: savedVideoIds.has(post._id.toString()),
          saves_count: post.saves_count || 0, // Use saves_count from Video document
        };
      });
    } else {
      // Không có userId - set default values and use saves_count from document
      enrichedPosts = filteredPosts.map((post) => {
        const postObj = post.toObject ? post.toObject() : post;
        return {
          ...postObj,
          is_liked: false,
          is_following: false,
          is_saved: false,
          saves_count: post.saves_count || 0, // Use saves_count from Video document
        };
      });
    }

    // Enrich với user info (username, display_name, avatar_url)
    const userIds = [...new Set(enrichedPosts.map((p) => p.user_id))];
    const users = await User.findAll({
      where: { user_id: userIds },
      attributes: ["user_id", "username", "display_name", "avatar_url"],
    });

    const userMap = new Map();
    users.forEach((user) => {
      userMap.set(user.user_id, {
        id: user.user_id,
        username: user.username,
        full_name: user.display_name,
        avatar: user.avatar_url,
      });
    });

    const enrichedWithUser = enrichedPosts.map((post) => ({
      ...post,
      user: userMap.get(post.user_id) || null,
    }));

    return {
      posts: enrichedWithUser,
      page,
      limit,
      total,
      pages,
    };
  },

  // READ - Lấy bài đăng của một user
  async getUserPosts(username, { page = 1, limit = 10, viewerId = null }) {
    const skip = (page - 1) * limit;

    // Find user by username
    const User = require("../models/User_mysql");
    const profileOwner = await User.findOne({
      where: { username },
      attributes: ["user_id", "is_private"],
    });

    if (!profileOwner) {
      throw new Error("User not found");
    }

    const userId = profileOwner.user_id;

    // If account is private, check permissions
    if (profileOwner.is_private) {
      const isOwnProfile = viewerId && parseInt(viewerId) === parseInt(userId);

      if (!isOwnProfile) {
        // Check if viewer is following
        if (!viewerId) {
          // Not logged in - cannot view private account's posts
          return {
            posts: [],
            page,
            limit,
            total: 0,
            pages: 0,
          };
        }

        const Follow = require("../models/Follow_mysql");
        const isFollowing = await Follow.findOne({
          where: {
            follower_id: parseInt(viewerId),
            following_id: parseInt(userId),
          },
        });

        if (!isFollowing) {
          // Not following - cannot view private account's posts
          return {
            posts: [],
            page,
            limit,
            total: 0,
            pages: 0,
          };
        }
      }
    }

    // Build filter based on privacy
    const filter = { user_id: userId, is_deleted: false };

    if (viewerId && parseInt(viewerId) === parseInt(userId)) {
      // Viewing own profile - show all videos (including unpublished/scheduled)
    } else {
      // Viewing another user's profile - only show published videos
      filter.is_published = true;

      if (viewerId) {
        // Logged in - show public and followers-only if following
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
    }

    const posts = await Video.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(filter);
    const pages = Math.ceil(total / limit);

    // Enrich data with user info, is_liked, is_saved if viewerId exists
    const profileUser = await User.findByPk(userId, {
      attributes: ["user_id", "username", "avatar_url", "display_name"],
    });

    let enrichedPosts = posts.map((post) => {
      const postObj = post.toObject ? post.toObject() : post;
      return {
        ...postObj,
        user: profileUser ? {
          user_id: profileUser.user_id,
          username: profileUser.username,
          avatar: profileUser.avatar_url,
          display_name: profileUser.display_name,
        } : null,
      };
    });

    // Add is_liked, is_saved, is_following if viewerId exists
    if (viewerId) {
      const Like = require("../models/Like_mongo");
      const Playlist = require("../models/Playlist_mongo");
      const Follow = require("../models/Follow_mysql");

      const postIds = posts.map((p) => p._id);

      // Batch check likes
      const userLikes = await Like.find({
        user_id: parseInt(viewerId),
        target_type: "video",
        target_id: { $in: postIds },
      });
      const likedPostIds = new Set(
        userLikes.map((like) => like.target_id.toString())
      );

      // Batch check saved
      const userPlaylists = await Playlist.find({
        user_id: parseInt(viewerId),
      }).select("videos.video_id");

      const savedPostIds = new Set();
      userPlaylists.forEach((playlist) => {
        playlist.videos.forEach((video) => {
          savedPostIds.add(video.video_id.toString());
        });
      });

      // Count saves for each post
      const saveCounts = await Playlist.aggregate([
        { $unwind: "$videos" },
        { $match: { "videos.video_id": { $in: postIds } } },
        { $group: { _id: "$videos.video_id", count: { $sum: 1 } } },
      ]);
      const saveCountMap = {};
      saveCounts.forEach((item) => {
        saveCountMap[item._id.toString()] = item.count;
      });

      // Check if viewer is following the post owner
      const isFollowing = await Follow.findOne({
        where: {
          follower_id: parseInt(viewerId),
          following_id: parseInt(userId),
        },
      });

      enrichedPosts = enrichedPosts.map((post) => ({
        ...post,
        is_liked: likedPostIds.has(post._id.toString()),
        is_saved: savedPostIds.has(post._id.toString()),
        saves_count: saveCountMap[post._id.toString()] || 0,
        is_following: !!isFollowing,
      }));
    }

    return {
      posts: enrichedPosts,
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
  async incrementViews(postId, userId = null) {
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

    // Log view to WatchHistory for analytics tracking
    if (userId) {
      const WatchHistory = require("../models/WatchHistory_mongo");
      await WatchHistory.create({
        user_id: parseInt(userId),
        video_id: postId,
        watch_duration: 0,
        watch_percentage: 0,
        is_completed: false,
      });
    }

    return updatedPost;
  },

  // Get trending posts based on views and recent creation
  async getTrendingPosts({ limit = 10, category_id = null }) {
    const filter = { 
      is_deleted: false,
      privacy: "public",
      is_published: true
    };
    if (category_id) {
      filter.category_id = category_id;
    }

    // Sort by views_count descending, then by creation date
    const posts = await Video.find(filter)
      .sort({ views_count: -1, createdAt: -1 })
      .limit(limit);

    return posts;
  },

  // Get scheduled posts for a user
  async getScheduledPosts(userId, { page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const filter = {
      user_id: userId,
      is_deleted: false,
      is_published: false, // Only unpublished scheduled posts
      scheduled_at: { $ne: null }, // Has a scheduled date
    };

    const posts = await Video.find(filter)
      .sort({ scheduled_at: 1 }) // Sort by scheduled date (earliest first)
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

  // Publish scheduled posts that are due
  async publishScheduledPosts() {
    const now = new Date();

    // Find all unpublished posts where scheduled_at <= now
    const duePosts = await Video.find({
      is_published: false,
      scheduled_at: { $lte: now, $ne: null },
      is_deleted: false,
    });

    console.log(`📅 Found ${duePosts.length} scheduled posts to publish`);

    // Update all due posts to published
    const result = await Video.updateMany(
      {
        is_published: false,
        scheduled_at: { $lte: now, $ne: null },
        is_deleted: false,
      },
      {
        $set: { is_published: true },
      }
    );

    console.log(`✅ Published ${result.modifiedCount} scheduled posts`);

    return {
      found: duePosts.length,
      published: result.modifiedCount,
      posts: duePosts,
    };
  },
};

module.exports = PostService;
