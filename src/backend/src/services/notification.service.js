const Notification = require("../models/Notification_mysql");
const User = require("../models/User_mysql");
const emitNotification = require("../utils/emitNotification");
const Video = require("../models/Video_mongo");

const NotificationService = {
  // create a new notification
  async createNotification({
    userId,
    actorId,
    type,
    content,
    relatedId,
    relatedType,
    app,
  }) {
    try {
      const notification = await Notification.create({
        user_id: userId,
        actor_id: actorId,
        type,
        content,
        related_id: relatedId ? relatedId.toString() : null,
        related_type: relatedType,
        is_read: false,
      });

      const fullNotification = await Notification.findByPk(
        notification.notification_id,
        {
          include: [
            {
              model: User,
              as: "actor",
              attributes: ["user_id", "username", "display_name", "avatar_url"],
            },
          ],
        }
      );

      const notificationData = fullNotification.toJSON();
      let videoAuthor = null;
      if (relatedType === "video" && relatedId) {
        try {
          const video = await Video.findById(relatedId)
            .select("user_id")
            .lean();
          if (video && video.user_id) {
            const author = await User.findByPk(video.user_id, {
              attributes: ["username"],
            });
            if (author) videoAuthor = author.username;
          }
        } catch (e) {
          console.error("Error fetching video author:", e);
        }
      }

      notificationData.video_author = videoAuthor;

      // realtime emit
      if (app) {
        emitNotification(app, userId, notificationData);
      }

      return notificationData;
    } catch (error) {
      console.error("Create Notification Error:", error);
      return null;
    }
  },

  // get a list of notifications
  async getUserNotifications(
    userId,
    { page = 1, limit = 20, unreadOnly = false }
  ) {
    const offset = (page - 1) * limit;
    const whereClause = { user_id: userId };
    if (unreadOnly) whereClause.is_read = false;

    const { count, rows } = await Notification.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "actor",
          attributes: ["user_id", "username", "display_name", "avatar_url"],
        },
      ],
    });

    const notifications = rows.map((n) => n.toJSON());

    const videoIds = notifications
      .filter(
        (n) =>
          (n.related_type === "video" || n.related_type === "comment") &&
          n.related_id
      )
      .map((n) => n.related_id);

    if (videoIds.length > 0) {
      try {
        const videos = await Video.find({ _id: { $in: videoIds } })
          .select("user_id")
          .lean();
        const videoOwnerMap = {};
        const ownerIds = new Set();

        videos.forEach((v) => {
          if (v.user_id) {
            videoOwnerMap[v._id.toString()] = v.user_id;
            ownerIds.add(v.user_id);
          }
        });

        if (ownerIds.size > 0) {
          const owners = await User.findAll({
            where: { user_id: [...ownerIds] },
            attributes: ["user_id", "username"],
          });

          const ownerUsernameMap = {};
          owners.forEach((u) => {
            ownerUsernameMap[u.user_id] = u.username;
          });

          notifications.forEach((n) => {
            if (
              (n.related_type === "video" || n.related_type === "comment") &&
              n.related_id
            ) {
              const ownerId = videoOwnerMap[n.related_id];
              if (ownerId && ownerUsernameMap[ownerId]) {
                n.video_author = ownerUsernameMap[ownerId];
              }
            }
          });
        }
      } catch (e) {
        console.error("Error enriching notifications with video authors:", e);
      }
    }

    return {
      notifications: notifications,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
    };
  },

  // mark as read for notification
  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({
      where: { notification_id: notificationId, user_id: userId },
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
    // Kiểm tra notification settings của followed user
    const followedUser = await User.findByPk(followedUserId, {
      attributes: ["notif_new_followers"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!followedUser || followedUser.notif_new_followers === false) return;

    return await this.createNotification({
      userId: followedUserId,
      actorId: followerUserId,
      type: "follow",
      content: "started following you",
      relatedId: followerUserId,
      relatedType: "user",
      app,
    });
  },

  // notification for like
  async notifyNewLike(videoOwnerId, likerUserId, videoId, app) {
    if (videoOwnerId.toString() === likerUserId.toString()) return;

    // Kiểm tra notification settings của video owner
    const videoOwner = await User.findByPk(videoOwnerId, {
      attributes: ["notif_likes"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!videoOwner || videoOwner.notif_likes === false) return;

    return await this.createNotification({
      userId: videoOwnerId,
      actorId: likerUserId,
      type: "like",
      content: "liked your video",
      relatedId: videoId,
      relatedType: "video",
      app,
    });
  },

  // notification for new comment
  async notifyNewComment(
    videoOwnerId,
    commenterUserId,
    videoId,
    commentId,
    app
  ) {
    if (videoOwnerId.toString() === commenterUserId.toString()) return;

    // Kiểm tra notification settings của video owner
    const videoOwner = await User.findByPk(videoOwnerId, {
      attributes: ["notif_comments"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!videoOwner || videoOwner.notif_comments === false) return;

    return await this.createNotification({
      userId: videoOwnerId,
      actorId: commenterUserId,
      type: "comment",
      content: "commented on your video",
      relatedId: videoId,
      relatedType: "video",
      app,
    });
  },

  // Thông báo khi có người trả lời bình luận
  async notifyReply(parentCommentOwnerId, replierId, videoId, app) {
    if (parentCommentOwnerId.toString() === replierId.toString()) return;

    // Kiểm tra notification settings của comment owner
    const commentOwner = await User.findByPk(parentCommentOwnerId, {
      attributes: ["notif_comments"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!commentOwner || commentOwner.notif_comments === false) return;

    return await this.createNotification({
      userId: parentCommentOwnerId,
      actorId: replierId,
      type: "comment",
      content: "replied to your comment",
      relatedId: videoId,
      relatedType: "video",
      app,
    });
  },

  // notification for mention in comment
  async notifyMentionInComment(
    mentionedUserId,
    mentionerUserId,
    videoId,
    commentId,
    app
  ) {
    if (mentionedUserId.toString() === mentionerUserId.toString()) return;

    // Kiểm tra notification settings của mentioned user
    const mentionedUser = await User.findByPk(mentionedUserId, {
      attributes: ["notif_mentions_tags"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!mentionedUser || mentionedUser.notif_mentions_tags === false) return;

    return await this.createNotification({
      userId: mentionedUserId,
      actorId: mentionerUserId,
      type: "mention",
      content: "mentioned you in a comment",
      relatedId: videoId,
      relatedType: "video",
      app,
    });
  },

  async notifyCommentLike(
    commentOwnerId,
    likerUserId,
    videoId,
    commentId,
    app
  ) {
    if (commentOwnerId.toString() === likerUserId.toString()) return;

    // Kiểm tra notification settings của comment owner
    const commentOwner = await User.findByPk(commentOwnerId, {
      attributes: ["notif_likes"],
    });

    // Chỉ tạo notification nếu user bật setting này
    if (!commentOwner || commentOwner.notif_likes === false) return;

    return await this.createNotification({
      userId: commentOwnerId,
      actorId: likerUserId,
      type: "like",
      content: "liked your comment",
      relatedId: videoId,
      relatedType: "video",
      app,
    });
  },

  // Đếm số thông báo chưa đọc
  async countUnread(userId) {
    const count = await Notification.count({
      where: {
        user_id: userId,
        is_read: false,
      },
    });
    return count;
  },

  // Xóa thông báo
  async deleteNotification(notificationId, userId) {
    const notification = await Notification.findOne({
      where: { notification_id: notificationId, user_id: userId },
    });

    if (!notification) throw new Error("Notification not found");

    await notification.destroy();
    return true;
  },
};

module.exports = NotificationService;
