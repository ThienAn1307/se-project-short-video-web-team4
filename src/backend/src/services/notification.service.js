const Notification = require("../models/Notification_mysql");
const User = require("../models/User_mysql");
const emitNotification = require("../utils/emitNotification");

const NotificationService = {
    // create a new notification
    async createNotification({userId, actorId, type, content, relatedId, relatedType, app}) {
        try {
            const notification = await Notification.create({
                user_id: userId,
                actor_id: actorId,
                type,
                content,
                related_id: relatedId ? relatedId.toString() : null,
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
        } catch (error) {
            console.error("Create Notification Error:", error);
            return null; 
        }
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

        return await this.createNotification({
            userId: followedUserId,
            actorId: followerUserId,
            type: "follow",
            content: "started following you",
            relatedId: followerUserId,
            relatedType: "user",
            app
        });
    },

    // notification for like
    async notifyNewLike(videoOwnerId, likerUserId, videoId, app) {
        if (videoOwnerId.toString() === likerUserId.toString()) return; 
        return await this.createNotification({
            userId: videoOwnerId,
            actorId: likerUserId,
            type: "like",
            content: "liked your video",
            relatedId: videoId,
            relatedType: "video",
            app
        });
    },

    // notification for new comment
    async notifyNewComment(videoOwnerId, commenterUserId, videoId, commentId, app) {
        if (videoOwnerId.toString() === commenterUserId.toString()) return;

        return await this.createNotification({
            userId: videoOwnerId,
            actorId: commenterUserId,
            type: "comment",
            content: "commented on your video",
            relatedId: videoId, 
            relatedType: "video",
            app
        });
    },

    // Thông báo khi có người trả lời bình luận
    async notifyReply(parentCommentOwnerId, replierId, videoId, app) {
        if (parentCommentOwnerId.toString() === replierId.toString()) return;

        return await this.createNotification({
            userId: parentCommentOwnerId,
            actorId: replierId,         
            type: "comment",           
            content: "replied to your comment",
            relatedId: videoId,
            relatedType: "video",
            app
        });
    },

    // notification for mention in comment
    async notifyMentionInComment(mentionedUserId, mentionerUserId, videoId, commentId, app) {
        if (mentionedUserId.toString() === mentionerUserId.toString()) return;

        return await this.createNotification({
            userId: mentionedUserId,
            actorId: mentionerUserId,
            type: "mention",
            content: "mentioned you in a comment",
            relatedId: videoId,
            relatedType: "video",
            app
        });
    },

    async notifyCommentLike(commentOwnerId, likerUserId, videoId, commentId, app) {
        if (commentOwnerId.toString() === likerUserId.toString()) return;

        return await this.createNotification({
            userId: commentOwnerId,
            actorId: likerUserId,
            type: "like", 
            content: "liked your comment",
            relatedId: videoId, 
            relatedType: "video",
            app
        });
    },

    // Đếm số thông báo chưa đọc
    async countUnread(userId) {
        const count = await Notification.count({
            where: {
                user_id: userId,
                is_read: false
            }
        });
        return count;
    },

    // Xóa thông báo
    async deleteNotification(notificationId, userId) {
        const notification = await Notification.findOne({
            where: { notification_id: notificationId, user_id: userId }
        });

        if (!notification) throw new Error("Notification not found");

        await notification.destroy();
        return true;
    }
};

module.exports = NotificationService;
