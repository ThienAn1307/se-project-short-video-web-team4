const Notification = require("../models/Notification_mysql");
const User = require("../models/User_mysql");
const emitNotification = require("../utils/emitNotification");

const NotificationService = {
    // create a new notification
    async createNotification({ userId, type, content, relatedId, relatedType, app }) {
        const notification = await Notification.create({
            user_id: userId,
            type,
            content,
            related_id: relatedId,
            related_type: relatedType,
            is_read: false
        });

        // realtime emit
        if (app) {
            emitNotification(app, userId, notification);
        }

        return notification;
    },

    // get a list of notifications
    async getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false }) {
        const offset = (page - 1) * limit;

        const whereClause = { user_id: userId };
        if (unreadOnly) whereClause.is_read = false;

        const { count, rows } = await Notification.findAndCountAll({
            where: whereClause,
            limit,
            offset,
            order: [["created_at", "DESC"]]
        });

        return {
            notifications: rows,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    },

    // mark as read for notification
    async markAsRead(notificationId, userId) {
        const notification = await Notification.findOne({
            where: { notification_id: notificationId, user_id: userId }
        });

        if (!notification) throw new Error("Notification not found");

        await notification.update({ is_read: true });
        return notification;
    },

    // mark as all read notifications
    async markAllAsRead(userId) {
        await Notification.update(
            { is_read: true },
            { where: { user_id: userId, is_read: false } }
        );

        return { message: "All notifications marked as read" };
    },

    // notification for new follower
    async notifyNewFollower(followedUserId, followerUserId, app) {
        const follower = await User.findByPk(followerUserId, {
            attributes: ["username", "display_name"]
        });

        if (!follower) return;

        const displayName = follower.display_name || follower.username;

        return await this.createNotification({
            userId: followedUserId,
            type: "follow",
            content: `${displayName} started following you`,
            relatedId: followerUserId,
            relatedType: "user",
            app
        });
    },

    // notification for like
    async notifyNewLike(videoOwnerId, likerUserId, videoId, app) {
        const liker = await User.findByPk(likerUserId, {
            attributes: ["username", "display_name"]
        });

        if (!liker) return;

        const displayName = liker.display_name || liker.username;

        return await this.createNotification({
            userId: videoOwnerId,
            type: "like",
            content: `${displayName} liked your video`,
            relatedId: videoId,
            relatedType: "video",
            app
        });
    },

    // notification for new comment
    async notifyNewComment(videoOwnerId, commenterUserId, videoId, commentId, app) {
        const commenter = await User.findByPk(commenterUserId, {
            attributes: ["username", "display_name"]
        });

        if (!commenter) return;

        const displayName = commenter.display_name || commenter.username;

        return await this.createNotification({
            userId: videoOwnerId,
            type: "comment",
            content: `${displayName} commented on your video`,
            relatedId: commentId,
            relatedType: "comment",
            app
        });
    },

    // notification for mention in comment
    async notifyMentionInComment(mentionedUserId, mentionerUserId, videoId, commentId, app) {
        const mentioner = await User.findByPk(mentionerUserId, {
            attributes: ["username", "display_name"]
        });

        if (!mentioner) return;

        const displayName = mentioner.display_name || mentioner.username;

        return await this.createNotification({
            userId: mentionedUserId,
            type: "mention",
            content: `${displayName} mentioned you in a comment`,
            relatedId: commentId,
            relatedType: "comment",
            app
        });
    }
};

module.exports = NotificationService;
