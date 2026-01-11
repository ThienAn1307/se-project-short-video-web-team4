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
  static async createComment(userId, postId, text, app, parentCommentId = null, session = null) {
    const opts = session ? { session } : {};

    const video = await Video.findById(postId).lean();
    if (!video) throw new Error("Post not found");

    const mentionRegex = /@(\w+)/g;
    const mentions = [...text.matchAll(mentionRegex)].map(m => m[1]);

    let mentionedUserIds = [];
    
    if (mentions.length > 0) {
       const users = await User.findAll({
           where: { username: mentions },
           attributes: ['user_id']
       });
       mentionedUserIds = users.map(u => u.user_id);
    }

    // Use correct Comment schema fields
    const commentData = {
      user_id: userId,
      video_id: postId,
      content: text,
      mentioned_users: mentionedUserIds
    };
    
    // Add parent_id if this is a reply
    if (parentCommentId) {
      commentData.parent_id = parentCommentId;
      console.log('📝 Creating reply with parent_id:', parentCommentId);
    } else {
      console.log('📝 Creating parent comment (no parent_id)');
    }
    
    const comment = await Comment.create([commentData], opts);

    // Always increment video's comments_count (for both parent and replies)
    await Video.updateOne(
      { _id: postId },
      { $inc: { comments_count: 1 } },
      opts
    );

    // If this is a reply, also increment parent comment's replies_count
    if (parentCommentId) {
      await Comment.updateOne(
        { _id: parentCommentId },
        { $inc: { replies_count: 1 } },
        opts
      );
    }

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

    // Notify mentioned users (excluding self and video owner)
    for (const mentionedUserId of mentionedUserIds) {
      if (String(mentionedUserId) !== String(userId) && String(mentionedUserId) !== String(video.user_id)) {
        await NotificationService.notifyMentionInComment(
          mentionedUserId,
          userId,
          video._id,
          comment[0]._id,
          app
        );
      }
    }

    if (parentCommentId) {
        const parentComment = await Comment.findById(parentCommentId);
        if (parentComment && String(parentComment.user_id) !== String(userId)) {
             await NotificationService.notifyReply(
                parentComment.user_id,
                userId,
                video._id,
                app
             );
        }
    }

    if (mentionedUserIds.length > 0) {
        for (const mUserId of mentionedUserIds) {
            if (String(mUserId) !== String(userId)) {
                await NotificationService.notifyMentionInComment(
                    mUserId,
                    userId,
                    video._id,
                    app
                );
            }
        }
    }

    return comment[0];
  }

  // Delete comment (soft delete)
  static async deleteComment(userId, commentId, session = null) {
    const opts = session ? { session } : {};

    // Find the comment
    const comment = await Comment.findById(commentId);
    if (!comment) throw new Error("Comment not found");

    // Check if user owns the comment
    if (String(comment.user_id) !== String(userId)) {
      throw new Error("Unauthorized: You can only delete your own comments");
    }

    // Check if already deleted
    if (comment.is_deleted) {
      throw new Error("Comment already deleted");
    }

    let totalDeletedCount = 1; // Count this comment

    // If this is a parent comment, also soft delete all its replies
    if (!comment.parent_id) {
      // Find all replies (children) of this comment
      const replies = await Comment.find({
        parent_id: commentId,
        is_deleted: false
      });

      if (replies.length > 0) {
        // Soft delete all replies
        await Comment.updateMany(
          { parent_id: commentId, is_deleted: false },
          { $set: { is_deleted: true } },
          opts
        );

        totalDeletedCount += replies.length; // Add count of deleted replies
      }
    }

    // Soft delete the comment itself
    await Comment.updateOne(
      { _id: commentId },
      { $set: { is_deleted: true } },
      opts
    );

    // Decrement video's comments_count by total deleted count
    await Video.updateOne(
      { _id: comment.video_id },
      { $inc: { comments_count: -totalDeletedCount } },
      opts
    );

    // If this is a reply, also decrement parent comment's replies_count
    if (comment.parent_id) {
      await Comment.updateOne(
        { _id: comment.parent_id },
        { $inc: { replies_count: -1 } },
        opts
      );
    }

    return { 
      success: true, 
      deletedCount: totalDeletedCount,
      message: totalDeletedCount > 1 
        ? `Đã xóa bình luận và ${totalDeletedCount - 1} câu trả lời` 
        : 'Đã xóa bình luận'
    };
  }

  // Extract @mentions from text
  static extractMentions(text) {
    const mentionRegex = /@([a-zA-Z0-9_]+)/g;
    const mentions = [];
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    
    return [...new Set(mentions)]; // Remove duplicates
  }

  static async getComments(postId, limit = 20, cursor = null, userId = null) {
    const query = { video_id: postId, is_deleted: false };
    if (cursor) query.createdAt = { $lt: cursor };

    const comments = await Comment.find(query).sort({ createdAt: -1 }).limit(limit);

    if (comments.length === 0) {
      return [];
    }

    // Get unique user IDs from comments
    const userIds = [...new Set(comments.map(c => c.user_id))];
    
    // Fetch user info from MySQL
    const users = await User.findAll({
      where: { user_id: userIds },
      attributes: ['user_id', 'username', 'display_name', 'avatar_url', 'is_verified']
    });
    
    // Create user map for quick lookup
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // Batch check likes if user is logged in
    let likedCommentIds = new Set();
    if (userId && comments.length > 0) {
      const commentIds = comments.map(c => c._id);
      const userLikes = await Like.find({
        user_id: parseInt(userId),
        target_type: "comment",
        target_id: { $in: commentIds }
      });
      likedCommentIds = new Set(
        userLikes.map(like => like.target_id.toString())
      );
    }
    
    // Enrich comments with user info and isLiked status
    return comments.map(comment => {
      const commentObj = comment.toObject ? comment.toObject() : comment;
      const user = userMap.get(comment.user_id);
      
      return {
        ...commentObj,
        user: user ? {
          user_id: user.user_id,
          username: user.username,
          display_name: user.display_name,
          avatar_url: user.avatar_url,
          is_verified: user.is_verified || false
        } : null,
        isLiked: likedCommentIds.has(comment._id.toString())
      };
    });
  }

  // like comment
  static async likeComment(userId, commentId, app, session = null) {
    const opts = session ? { session } : {};

    try {
      const comment = await Comment.findById(commentId);
      if (!comment) throw new Error("Comment not found");

      // Create like record
      await Like.create(
        [
          {
            user_id: userId,
            target_type: "comment",
            target_id: commentId,
          },
        ],
        opts
      );

      // Increment comment's likes_count
      await Comment.updateOne(
        { _id: commentId },
        { $inc: { likes_count: 1 } },
        opts
      );

      //trigger like cmt
      if (comment.user_id.toString() !== userId.toString()) {
         await NotificationService.notifyCommentLike(
            comment.user_id, 
            userId,         
            comment.video_id, 
            comment._id,
            app
         );
      }

      return true;
    } catch (err) {
      if (err.code === 11000) return false; // already liked
      throw err;
    }
  }

  // unlike comment
  static async unlikeComment(userId, commentId, session = null) {
    const opts = session ? { session } : {};
    
    const removed = await Like.findOneAndDelete(
      {
        user_id: userId,
        target_type: "comment",
        target_id: commentId,
      },
      opts
    );

    if (removed) {
      await Comment.updateOne(
        { _id: commentId },
        { $inc: { likes_count: -1 } },
        opts
      );
    }

    return !!removed;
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
