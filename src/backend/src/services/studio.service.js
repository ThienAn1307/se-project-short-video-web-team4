const Video = require("../models/Video_mongo");
const Like = require("../models/Like_mongo");
const Comment = require("../models/Comment_mongo");
const Follow = require("../models/Follow_mysql");
const User = require("../models/User_mysql");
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

      // Tính tổng comments TRONG KHOẢNG THỜI GIAN (days ngày qua, chỉ parent comments)
      const totalComments = await Comment.countDocuments({
        video_id: { $in: videoIds },
        parent_id: null,
        is_deleted: false,
        createdAt: { $gte: startDate },
      });

      // Tính tổng shares từ tất cả videos
      const totalShares = userVideos.reduce(
        (sum, video) => sum + (video.shares_count || 0),
        0
      );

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

        // Count comments created in this day for user's videos (only parent comments)
        const dayComments = await Comment.countDocuments({
          video_id: { $in: videoIds },
          parent_id: null,
          is_deleted: false,
          createdAt: {
            $gte: date,
            $lt: nextDate,
          },
        });

        // Get all videos of user and sum their views_count (cumulative)
        // Note: This shows cumulative views, not daily increment
        // For true daily views, you'd need a separate tracking collection
        const dayViews = userVideos.reduce(
          (sum, video) => sum + (video.views_count || 0),
          0
        );

        chartData.push({
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          views: dayViews,
          profileViews: 0, // Tạm thời set 0 (cần tracking riêng)
          likes: dayLikes,
          comments: dayComments,
          shares: 0, // Tạm thời set 0 (cần tracking riêng)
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
          // Only count parent comments (not replies) to match video's comments_count field
          const commentsCount = await Comment.countDocuments({
            video_id: post._id,
            parent_id: null,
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
};

module.exports = StudioService;
