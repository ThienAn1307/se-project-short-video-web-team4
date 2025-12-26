const Notification = require("../models/Notification_mysql");
const User = require("../models/User_mysql");

const NotificationService = {
    // Tạo thông báo mới
    async createNotification({ userId, type, content, relatedId, relatedType }) {
        const notification = await Notification.create({
            user_id: userId,
            type, // 'like', 'comment', 'follow', 'mention', 'system'
            content,
            related_id: relatedId,
            related_type: relatedType, // 'video', 'comment', 'user'
            is_read: false
        });

        return notification;
    },

    // Lấy danh sách thông báo của user
    async getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false }) {
        const offset = (page - 1) * limit;

        const whereClause = { user_id: userId };
        if (unreadOnly) {
            whereClause.is_read = false;
        }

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

    // Đánh dấu thông báo đã đọc
    async markAsRead(notificationId, userId) {
        const notification = await Notification.findOne({
            where: {
                notification_id: notificationId,
                user_id: userId
            }
        });

        if (!notification) {
            throw new Error("Notification not found");
        }

        await notification.update({ is_read: true });
        return notification;
    },

    // Đánh dấu tất cả thông báo đã đọc
    async markAllAsRead(userId) {
        await Notification.update(
            { is_read: true },
            {
                where: {
                    user_id: userId,
                    is_read: false
                }
            }
        );

        return { message: "All notifications marked as read" };
    },

    // Xóa thông báo
    async deleteNotification(notificationId, userId) {
        const notification = await Notification.findOne({
            where: {
                notification_id: notificationId,
                user_id: userId
            }
        });

        if (!notification) {
            throw new Error("Notification not found");
        }

        await notification.destroy();
        return { message: "Notification deleted" };
    },

    // Đếm số thông báo chưa đọc
    async getUnreadCount(userId) {
        const count = await Notification.count({
            where: {
                user_id: userId,
                is_read: false
            }
        });

        return { unreadCount: count };
    },

    // Tạo thông báo cho nhiều user (broadcast)
    async createBulkNotifications(userIds, { type, content, relatedId, relatedType }) {
        const notifications = userIds.map(userId => ({
            user_id: userId,
            type,
            content,
            related_id: relatedId,
            related_type: relatedType,
            is_read: false
        }));

        await Notification.bulkCreate(notifications);
        return { message: `Created ${notifications.length} notifications` };
    },

    // Helper: Tạo thông báo khi có người follow
    async notifyNewFollower(followedUserId, followerUserId) {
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
            relatedType: "user"
        });
    },

    // Helper: Tạo thông báo khi có like
    async notifyNewLike(videoOwnerId, likerUserId, videoId) {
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
            relatedType: "video"
        });
    },

    // Helper: Tạo thông báo khi có comment
    async notifyNewComment(videoOwnerId, commenterUserId, videoId, commentId) {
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
            relatedType: "comment"
        });
    }
};

module.exports = NotificationService;
