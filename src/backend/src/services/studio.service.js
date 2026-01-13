const Video = require("../models/Video_mongo");
const Like = require("../models/Like_mongo");
const Comment = require("../models/Comment_mongo");
const Share = require("../models/Share_mongo");
const Follow = require("../models/Follow_mysql");
const User = require("../models/User_mysql");
const WatchHistory = require("../models/WatchHistory_mongo");
const mongoose = require("mongoose");

const StudioService = {
  /**
   * Lấy thống kê analytics cho studio dashboard
   * @param {number} userId - ID của user hiện tại
   * @param {number} days - Số ngày lấy dữ liệu (default 7)
   */
  async getStudioStats(userId, days = 7) {
    try {      
      // Tính ngày bắt đầu
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Lấy tất cả videos của user
      const userVideos = await Video.find({
        user_id: parseInt(userId),
        is_deleted: false,
      });

      const videoIds = userVideos.map((v) => v._id);

      // Tính tổng views từ tất cả videos
      const totalViews = userVideos.reduce(
        (sum, video) => sum + (video.views_count || 0),
        0
      );

      // Tính tổng likes TRONG KHOẢNG THỜI GIAN (days ngày qua)
      const totalLikes = await Like.countDocuments({
        target_type: 'video',
        target_id: { $in: videoIds },
        createdAt: { $gte: startDate },
      });

      // Tính tổng comments TRONG KHOẢNG THỜI GIAN (days ngày qua, bao gồm cả replies)
      const totalComments = await Comment.countDocuments({
        video_id: { $in: videoIds },
        is_deleted: false,
        createdAt: { $gte: startDate },
      });

      // Tính tổng shares TRONG KHOẢNG THỜI GIAN từ Share model
      const totalShares = await Share.countDocuments({
        video_id: { $in: videoIds },
        createdAt: { $gte: startDate },
      });

      // Lấy profile views của user (nếu có tracking)
      // Tạm thời set 0 vì chưa có model tracking profile views
      const profileViews = 0;

      // Lấy dữ liệu chart theo ngày (days ngày qua)
      const chartData = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);

        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        // Count likes created in this day for user's videos
        const dayLikes = await Like.countDocuments({
          target_type: 'video',
          target_id: { $in: videoIds },
          createdAt: {
            $gte: date,
            $lt: nextDate,
          },
        });

        // Count comments created in this day for user's videos (bao gồm cả replies)
        const dayComments = await Comment.countDocuments({
          video_id: { $in: videoIds },
          is_deleted: false,
          createdAt: {
            $gte: date,
            $lt: nextDate,
          },
        });

        // Count views from WatchHistory for this day
        const dayViews = await WatchHistory.countDocuments({
          video_id: { $in: videoIds },
          createdAt: {
            $gte: date,
            $lt: nextDate,
          },
        });

        // Count shares for this day
        const dayShares = await Share.countDocuments({
          video_id: { $in: videoIds },
          createdAt: {
            $gte: date,
            $lt: nextDate,
          },
        });

        chartData.push({
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          views: dayViews,
          profileViews: 0, // Tạm thời set 0 (cần tracking riêng)
          likes: dayLikes,
          comments: dayComments,
          shares: dayShares,
        });
      }

      // Lấy số followers (người follow mình)
      const followerCount = await Follow.count({
        where: { following_id: parseInt(userId) },
      });

      // Lấy số following (mình follow người khác)
      const followingCount = await Follow.count({
        where: { follower_id: parseInt(userId) },
      });

      return {
        metrics: {
          videoViews: {
            total: totalViews,
            change: 0, // Có thể tính % thay đổi so với kỳ trước nếu cần
          },
          profileViews: {
            total: profileViews,
            change: 0,
          },
          likes: {
            total: totalLikes,
            change: 0,
          },
          comments: {
            total: totalComments,
            change: 0,
          },
          shares: {
            total: totalShares,
            change: 0,
          },
        },
        chartData,
        userStats: {
          followers: followerCount,
          following: followingCount,
          totalVideos: userVideos.length,
        },
      };
    } catch (err) {
      console.error("GET STUDIO STATS ERROR:", err);
      throw err;
    }
  },

  /**
   * Lấy bài đăng gần đây của user
   * @param {number} userId - ID của user hiện tại
   * @param {number} limit - Số lượng bài đăng
   */
  async getRecentPosts(userId, limit = 10) {
    try {
      const posts = await Video.find({
        user_id: parseInt(userId),
        is_deleted: false,
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      // Enrich với số lượng likes và comments
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const likesCount = await Like.countDocuments({
            target_type: 'video',
            target_id: post._id,
          });
          // Count all comments (bao gồm cả replies)
          const commentsCount = await Comment.countDocuments({
            video_id: post._id,
            is_deleted: false,
          });

          return {
            ...post,
            likes_count: likesCount,
            comments_count: commentsCount,
          };
        })
      );

      return enrichedPosts;
    } catch (err) {
      console.error("GET RECENT POSTS ERROR:", err);
      throw err;
    }
  },
  /**
   * Lấy comments gần đây trên videos của user
   * @param {number} userId - ID của user hiện tại
   * @param {number} limit - Số lượng comments
   */
  async getRecentComments(userId, limit = 10) {
    try {
      // Lấy tất cả video IDs của user
      const userVideos = await Video.find({
        user_id: parseInt(userId),
        is_deleted: false,
      }).select("_id");

      const videoIds = userVideos.map((v) => v._id);

      // Lấy comments gần đây trên các videos này
      const comments = await Comment.find({
        video_id: { $in: videoIds },
        is_deleted: false,
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      // Enrich với thông tin user
      const enrichedComments = await Promise.all(
        comments.map(async (comment) => {
          const user = await User.findOne({
            where: { user_id: comment.user_id },
            attributes: ["user_id", "username", "display_name", "avatar_url"],
          });

          const video = await Video.findById(comment.video_id).select(
            "title thumbnail_url"
          );

          return {
            ...comment,
            user: user ? user.toJSON() : null,
            video: video ? video.toObject() : null,
          };
        })
      );

      return enrichedComments;
    } catch (err) {
      console.error("GET RECENT COMMENTS ERROR:", err);
      throw err;
    }
  },

  /**
   * Lấy tất cả bài đăng của user với filtering, search và pagination
   * @param {number} userId - ID của user hiện tại
   * @param {object} options - Filter và pagination options
   */
  async getPosts(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        privacy,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = options;

      // Build filter query
      const filter = {
        user_id: parseInt(userId),
      };

      // Filter by status
      if (status) {
        if (status === 'published') {
          filter.is_published = true;
          filter.is_deleted = false;
          filter.$or = [
            { scheduled_at: null },
            { scheduled_at: { $lte: new Date() } },
          ];
        } else if (status === 'draft') {
          filter.is_published = false;
          filter.is_deleted = false;
          filter.$or = [
            { scheduled_at: null },
            { scheduled_at: { $lte: new Date() } },
          ];
        } else if (status === 'scheduled') {
          filter.is_published = false;
          filter.scheduled_at = { $gt: new Date() };
          filter.is_deleted = false;
        } else if (status === 'deleted') {
          filter.is_deleted = true;
        }
      } else {
        // Default: show all including deleted ones
        // We show everything for the user to manage
      }

      // Filter by privacy
      if (privacy) {
        filter.privacy = privacy;
      }

      // Search by title or description
      if (search && search.trim()) {
        filter.$or = [
          { title: { $regex: search.trim(), $options: 'i' } },
          { description: { $regex: search.trim(), $options: 'i' } },
        ];
      }

      // Build sort object
      const sortObject = {};
      if (sortBy === 'views') {
        sortObject.views_count = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'likes') {
        sortObject.likes_count = sortOrder === 'asc' ? 1 : -1;
      } else {
        sortObject.createdAt = sortOrder === 'asc' ? 1 : -1;
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const [posts, total] = await Promise.all([
        Video.find(filter)
          .sort(sortObject)
          .skip(skip)
          .limit(limit)
          .lean(),
        Video.countDocuments(filter),
      ]);

      // Enrich posts với thông tin likes và comments count
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const [likesCount, commentsCount] = await Promise.all([
            Like.countDocuments({
              target_type: 'video',
              target_id: post._id,
            }),
            Comment.countDocuments({
              video_id: post._id,
              is_deleted: false,
            }),
          ]);

          return {
            ...post,
            likes_count: likesCount,
            comments_count: commentsCount,
            // Determine status for frontend
            status: post.is_deleted
              ? 'deleted'
              : post.scheduled_at && post.scheduled_at > new Date()
              ? 'scheduled'
              : post.is_published
              ? 'published'
              : 'draft',
          };
        })
      );

      return {
        posts: enrichedPosts,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit,
        },
      };
    } catch (err) {
      console.error("GET STUDIO POSTS ERROR:", err);
      throw err;
    }
  },
  
  /**
   * Lấy tất cả comments trên videos của user với filtering và search
   * @param {number} userId - ID của user hiện tại
   * @param {object} options - Filter và pagination options
   */
  async getComments(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'createdAt', // 'createdAt', 'followerCount'
        sortOrder = 'desc', // 'asc', 'desc'
        minFollowers = null, // Lọc theo số followers tối thiểu
      } = options;

      // Lấy tất cả video IDs của user
      const userVideos = await Video.find({
        user_id: parseInt(userId),
        is_deleted: false,
      }).select("_id title thumbnail_url");

      const videoIds = userVideos.map((v) => v._id);

      // Build filter query
      const filter = {
        video_id: { $in: videoIds },
        is_deleted: false,
      };

      // Search by content
      if (search && search.trim()) {
        filter.content = { $regex: search.trim(), $options: 'i' };
      }

      // Build sort object
      const sortObject = {};
      sortObject.createdAt = sortOrder === 'asc' ? 1 : -1;

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const [comments, total] = await Promise.all([
        Comment.find(filter)
          .sort(sortObject)
          .skip(skip)
          .limit(limit)
          .lean(),
        Comment.countDocuments(filter),
      ]);

      // Enrich với thông tin user và video
      const enrichedComments = await Promise.all(
        comments.map(async (comment) => {
          const user = await User.findOne({
            where: { user_id: comment.user_id },
            attributes: ["user_id", "username", "display_name", "avatar_url"],
          });

          const video = userVideos.find(v => v._id.toString() === comment.video_id.toString());

          // Get follower count for the commenter
          let followerCount = 0;
          if (user) {
            followerCount = await Follow.count({
              where: { following_id: user.user_id },
            });
          }

          return {
            ...comment,
            user: user ? { ...user.toJSON(), followerCount } : null,
            video: video ? video.toObject() : null,
          };
        })
      );

      // Filter by minimum followers if specified
      let filteredComments = enrichedComments;
      if (minFollowers !== null && minFollowers > 0) {
        filteredComments = enrichedComments.filter(
          comment => comment.user && comment.user.followerCount >= minFollowers
        );
      }

      // Sort by follower count if specified
      if (sortBy === 'followerCount') {
        filteredComments.sort((a, b) => {
          const aFollowers = a.user?.followerCount || 0;
          const bFollowers = b.user?.followerCount || 0;
          return sortOrder === 'asc' ? aFollowers - bFollowers : bFollowers - aFollowers;
        });
      }

      return {
        comments: filteredComments,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit,
        },
      };
    } catch (err) {
      console.error("GET STUDIO COMMENTS ERROR:", err);
      throw err;
    }
  },
};

module.exports = StudioService;
