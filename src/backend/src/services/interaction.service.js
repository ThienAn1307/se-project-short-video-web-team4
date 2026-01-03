const mongoose = require("mongoose");
const Like = require("../models/Like_mongo");
const Comment = require("../models/Comment_mongo");
const Video = require("../models/Video_mongo");
const Share = require("../models/Share_mongo");
const Follow = require("../models/Follow_mysql");
const User = require("../models/User_mysql");
const NotificationService = require("./notification.service");

class InteractionsService {
  // like
  static async likePost(userId, postId, app, session = null) {
    const opts = session ? { session } : {};

    try {
      const video = await Video.findById(postId).lean();
      if (!video) throw new Error("Post not found");

      // Use correct Like schema fields
      await Like.create(
        [
          {
            user_id: userId,
            target_type: "video",
            target_id: postId,
          },
        ],
        opts
      );

      await Video.updateOne(
        { _id: postId },
        { $inc: { likes_count: 1 } },
        opts
      );

      // do not notify self
      if (String(video.user_id) !== String(userId)) {
        await NotificationService.notifyNewLike(
          video.user_id,
          userId,
          video._id,
          app
        );
      }

      return true;
    } catch (err) {
      if (err.code === 11000) return false; // already liked
      throw err;
    }
  }

  // unlike
  static async unlikePost(userId, postId, session = null) {
    const opts = session ? { session } : {};
    const removed = await Like.findOneAndDelete(
      {
        user_id: userId,
        target_type: "video",
        target_id: postId,
      },
      opts
    );

    if (removed) {
      await Video.updateOne(
        { _id: postId },
        { $inc: { likes_count: -1 } },
        opts
      );
    }

    return !!removed;
  }

  // comment
  static async createComment(userId, postId, text, app, session = null) {
    const opts = session ? { session } : {};

    const video = await Video.findById(postId).lean();
    if (!video) throw new Error("Post not found");

    // Use correct Comment schema fields
    const comment = await Comment.create(
      [
        {
          user_id: userId,
          video_id: postId,
          content: text,
        },
      ],
      opts
    );

    await Video.updateOne(
      { _id: postId },
      { $inc: { comments_count: 1 } },
      opts
    );

    // do not notify self
    if (String(video.user_id) !== String(userId)) {
      await NotificationService.notifyNewComment(
        video.user_id,
        userId,
        video._id,
        comment[0]._id,
        app
      );
    }

    return comment[0];
  }

  static async getComments(postId, limit = 20, cursor = null) {
    const query = { video_id: postId, is_deleted: false };
    if (cursor) query.createdAt = { $lt: cursor };

    return Comment.find(query).sort({ createdAt: -1 }).limit(limit);
  }

  // follow
  static async followUser(followerId, followingId, app) {
    if (String(followerId) === String(followingId)) {
      throw new Error("cannot follow self");
    }

    try {
      await Follow.create({
        follower_id: followerId,
        following_id: followingId,
      });

      await User.increment("following_count", {
        where: { user_id: followerId },
      });

      await User.increment("follower_count", {
        where: { user_id: followingId },
      });

      await NotificationService.notifyNewFollower(followingId, followerId, app);

      return true;
    } catch (err) {
      if (err.name === "SequelizeUniqueConstraintError") return false;
      throw err;
    }
  }

  static async unfollowUser(followerId, followingId) {
    const removed = await Follow.destroy({
      where: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    if (removed) {
      await User.decrement("following_count", {
        where: { user_id: followerId },
      });

      await User.decrement("follower_count", {
        where: { user_id: followingId },
      });
    }

    return !!removed;
  }

  // Check if user is following another user
  static async checkFollowing(followerId, followingId) {
    const follow = await Follow.findOne({
      where: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    return !!follow;
  }

  // Get followers list
  static async getFollowers(userId, limit = 20, offset = 0) {
    const followers = await Follow.findAll({
      where: { following_id: userId },
      limit,
      offset,
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "follower",
          attributes: [
            "user_id",
            "username",
            "display_name",
            "avatar_url",
            "is_verified",
          ],
        },
      ],
    });

    const total = await Follow.count({
      where: { following_id: userId },
    });

    return { followers, total };
  }

  // Get following list
  static async getFollowing(userId, limit = 20, offset = 0) {
    const following = await Follow.findAll({
      where: { follower_id: userId },
      limit,
      offset,
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "following",
          attributes: [
            "user_id",
            "username",
            "display_name",
            "avatar_url",
            "is_verified",
          ],
        },
      ],
    });

    const total = await Follow.count({
      where: { follower_id: userId },
    });

    return { following, total };
  }

  // Check if user has liked a post
  static async checkUserLikedPost(userId, postId) {
    const like = await Like.findOne({
      user_id: userId,
      target_type: "video",
      target_id: postId,
    });

    return !!like;
  }

  // Get likes for a specific post
  static async getLikesForPost(postId, limit = 20, offset = 0) {
    const likes = await Like.find({
      target_type: "video",
      target_id: postId,
    })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);

    const total = await Like.countDocuments({
      target_type: "video",
      target_id: postId,
    });

    return { likes, total };
  }

  // Share a post
  static async sharePost(userId, videoId, platform = "other") {
    const video = await Video.findById(videoId);
    if (!video) throw new Error("Video not found");

    // Create share record
    const share = await Share.create({
      user_id: userId,
      video_id: videoId,
      platform,
    });

    // Increment shares count
    await Video.updateOne({ _id: videoId }, { $inc: { shares_count: 1 } });

    return share;
  }

  // Get shares for a post
  static async getSharesForPost(videoId, limit = 20, offset = 0) {
    const shares = await Share.find({ video_id: videoId })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);

    const total = await Share.countDocuments({ video_id: videoId });

    return { shares, total };
  }
}

module.exports = InteractionsService;
