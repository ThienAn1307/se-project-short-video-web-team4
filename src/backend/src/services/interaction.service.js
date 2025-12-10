const mongoose = require('mongoose');
const Like = require('../models/Like_mongo');
const Comment = require('../models/Comment_mongo');
const Follow = require('../models/Follow_mongo');
const Video = require('../models/Video_mongo');
const User = require('../models/User_mysql');

class InteractionsService {
    // like 
    static async likePost(userId, postId, session = null) {
        const opts = session ? { session } : {};
        try {
            await Like.create([{ user: userId, post: postId }], opts);
            await Post.updateOne({ _id: postId }, { $inc: { likesCount: 1 } }, opts);
            return true;
        } catch (err) {
            if (err.code === 11000) return false; // already liked
            throw err;
        }
    }

    // unlike
    static async unlikePost(userId, postId, session = null) {
        const opts = session ? { session } : {};
        const removed = await Like.findOneAndDelete({ user: userId, post: postId }, opts);
        if (removed) await Post.updateOne({ _id: postId }, { $inc: { likesCount: -1 } }, opts);
        return !!removed;
    }

    // comment
    static async createComment(userId, postId, text, session = null) {
        const opts = session ? { session } : {};
        const comment = await Comment.create([{ user: userId, post: postId, text }], opts);
        await Post.updateOne({ _id: postId }, { $inc: { commentsCount: 1 } }, opts);
        return comment[0];
    }

    static async getComments(postId, limit = 20, cursor = null) {
        const query = { post: postId };
        if (cursor) query.createdAt = { $lt: cursor };
        return Comment.find(query).sort({ createdAt: -1 }).limit(limit);
    }

    // follow
    static async followUser(followerId, followingId, session = null) {
        if (String(followerId) === String(followingId)) throw new Error('cannot follow self');
        const opts = session ? { session } : {};
        try {
            await Follow.create([{ follower: followerId, following: followingId }], opts);
            await User.updateOne({ _id: followerId }, { $inc: { followingCount: 1 } }, opts);
            await User.updateOne({ _id: followingId }, { $inc: { followersCount: 1 } }, opts);
            return true;
        } catch (err) {
            if (err.code === 11000) return false; // already following
            throw err;
        }
    }

    static async unfollowUser(followerId, followingId, session = null) {
        const opts = session ? { session } : {};
        const removed = await Follow.findOneAndDelete({ follower: followerId, following: followingId }, opts);
        if (removed) {
            await User.updateOne({ _id: followerId }, { $inc: { followingCount: -1 } }, opts);
            await User.updateOne({ _id: followingId }, { $inc: { followersCount: -1 } }, opts);
        }
        return !!removed;
    }

    // like + create notification atomically
    static async likePostWithNotification(userId, postId, notifyFn) {
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const created = await this.likePost(userId, postId, session);
            if (created) {
                await notifyFn({ type: 'like', actor: userId, post: postId }, { session });
            }
            await session.commitTransaction();
            return created;
        } catch (err) {
            await session.abortTransaction();
            throw err;
        } finally {
            session.endSession();
        }
    }
}

module.exports = InteractionsService;
