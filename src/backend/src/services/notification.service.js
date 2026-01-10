const Notification = require("../models/Notification_mysql");
const User = require("../models/User_mysql");
const emitNotification = require("../utils/emitNotification");

const NotificationService = {
    // create a new notification
    async createNotification({userId, actorId, type, content, relatedId, relatedType, app}) {
        const notification = await Notification.create({
            user_id: userId,
            actor_id: actorId,
            type,
            content,
            related_id: relatedId,
            related_type: relatedType,
            is_read: false
        });

        const fullNotification = await Notification.findByPk(notification.notification_id, {
            include: [{
                model: User,
                as: 'actor',
                attributes: ['user_id', 'username', 'display_name', 'avatar_url']
            }]
        });

        // realtime emit
        if (app) {
            emitNotification(app, userId, fullNotification);
        }

        return fullNotification;
    },

    // get a list of notifications
    async getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false }) {
        const offset = (page - 1) * limit;
        const whereClause = { user_id: userId };
        if (unreadOnly) whereClause.is_read = false;

        const { count, rows } = await Notification.findAndCountAll({
            where: whereClause,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
            include: [{ // Join bảng User để lấy avatar người gửi
                model: User,
                as: 'actor',
                attributes: ['user_id', 'username', 'display_name', 'avatar_url']
            }]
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
        // const follower = await User.findByPk(followerUserId, {
        //     attributes: ["username", "display_name"]
        // });

        // if (!follower) return;

        // const displayName = follower.display_name || follower.username;

        return await this.createNotification({
            userId: followedUserId,
            actorId: followerUserId,
            type: "follow",
            // content: `${displayName} started following you`,
            content: "started following you",
            relatedId: followerUserId,
            relatedType: "user",
            app
        });
    },

    // notification for like
    async notifyNewLike(videoOwnerId, likerUserId, videoId, app) {
        // const liker = await User.findByPk(likerUserId, {
        //     attributes: ["username", "display_name"]
        // });

        // if (!liker) return;

        // const displayName = liker.display_name || liker.username;
        if (videoOwnerId.toString() === likerUserId.toString()) return; // Tự like thì không noti
        return await this.createNotification({
            userId: videoOwnerId,
            actorId: likerUserId,
            type: "like",
            // content: `${displayName} liked your video`,
            content: "liked your video",
            relatedId: videoId,
            relatedType: "video",
            app
        });
    },

    // notification for new comment
    async notifyNewComment(videoOwnerId, commenterUserId, videoId, commentId, app) {
        // const commenter = await User.findByPk(commenterUserId, {
        //     attributes: ["username", "display_name"]
        // });

        // if (!commenter) return;

        // const displayName = commenter.display_name || commenter.username;
        if (videoOwnerId.toString() === commenterUserId.toString()) return;

        return await this.createNotification({
            userId: videoOwnerId,
            actorId: commenterUserId,
            type: "comment",
            // content: `${displayName} commented on your video`,
            content: "commented on your video",
            // relatedId: commentId,
            // relatedType: "comment",
            relatedId: videoId, // Link về video chứa comment
            relatedType: "video",
            app
        });
    },

    // notification for mention in comment
    async notifyMentionInComment(mentionedUserId, mentionerUserId, videoId, commentId, app) {
        // const mentioner = await User.findByPk(mentionerUserId, {
        //     attributes: ["username", "display_name"]
        // });

        // if (!mentioner) return;

        // const displayName = mentioner.display_name || mentioner.username;
        if (mentionedUserId.toString() === mentionerUserId.toString()) return;

        return await this.createNotification({
            userId: mentionedUserId,
            actorId: mentionerUserId,
            type: "mention",
            // content: `${displayName} mentioned you in a comment`,
            content: "mentioned you in a comment",
            // relatedId: commentId,
            // relatedType: "comment",
            relatedId: videoId,
            relatedType: "video",
            app
        });
    }
};

module.exports = NotificationService;
