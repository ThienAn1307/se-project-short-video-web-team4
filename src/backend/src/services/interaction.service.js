const mongoose = require("mongoose");
const Like = require("../models/Like_mongo");
const Comment = require("../models/Comment_mongo");
const Video = require("../models/Video_mongo");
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

            await Like.create([{ user: userId, post: postId }], opts);
            await Video.updateOne(
                { _id: postId },
                { $inc: { likesCount: 1 } },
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
            { user: userId, post: postId },
            opts
        );

        if (removed) {
            await Video.updateOne(
                { _id: postId },
                { $inc: { likesCount: -1 } },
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

        const comment = await Comment.create(
            [{ user: userId, post: postId, text }],
            opts
        );

        await Video.updateOne(
            { _id: postId },
            { $inc: { commentsCount: 1 } },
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
        const query = { post: postId };
        if (cursor) query.createdAt = { $lt: cursor };

        return Comment.find(query)
            .sort({ createdAt: -1 })
            .limit(limit);
    }

    // follow
    static async followUser(followerId, followingId, app) {
        if (String(followerId) === String(followingId)) {
            throw new Error("cannot follow self");
        }

        try {
            await Follow.create({
                follower_id: followerId,
                following_id: followingId
            });

            await User.increment("following_count", {
                where: { user_id: followerId }
            });

            await User.increment("follower_count", {
                where: { user_id: followingId }
            });

            await NotificationService.notifyNewFollower(
                followingId,
                followerId,
                app
            );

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
                following_id: followingId
            }
        });

        if (removed) {
            await User.decrement("following_count", {
                where: { user_id: followerId }
            });

            await User.decrement("follower_count", {
                where: { user_id: followingId }
            });
        }

        return !!removed;
    }
}

module.exports = InteractionsService;
