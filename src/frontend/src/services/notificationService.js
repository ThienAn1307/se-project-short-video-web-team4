// src/frontend/src/services/notificationService.js

import axiosClient from "@/utils/axiosClient";

export const notificationService = {
  /**
   * Lấy danh sách thông báo của user hiện tại
   * @param {Object} params - { page, limit, unreadOnly }
   */
  getNotifications: async (params = {}) => {
    const { page = 1, limit = 20, unreadOnly = false } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (unreadOnly) {
      queryParams.append("unreadOnly", "true");
    }

    const response = await axiosClient.get(
      `/notifications?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Lấy số lượng thông báo chưa đọc
   */
  getUnreadCount: async () => {
    const response = await axiosClient.get("/notifications/unread/count");
    return response.data;
  },

  /**
   * Đánh dấu một thông báo đã đọc
   * @param {number} notificationId - ID của thông báo
   */
  markAsRead: async (notificationId) => {
    const response = await axiosClient.put(
      `/notifications/${notificationId}/read`
    );
    return response.data;
  },

  /**
   * Đánh dấu tất cả thông báo đã đọc
   */
  markAllAsRead: async () => {
    const response = await axiosClient.put("/notifications/read-all");
    return response.data;
  },

  /**
   * Xóa một thông báo
   * @param {number} notificationId - ID của thông báo
   */
  deleteNotification: async (notificationId) => {
    const response = await axiosClient.delete(
      `/notifications/${notificationId}`
    );
    return response.data;
  },

  /**
   * Xóa tất cả thông báo đã đọc
   */
  deleteAllRead: async () => {
    const response = await axiosClient.delete("/notifications/read");
    return response.data;
  },

  /**
   * Helper: Lấy chỉ thông báo chưa đọc
   * @param {Object} params - { page, limit }
   */
  getUnreadNotifications: async (params = {}) => {
    return notificationService.getNotifications({
      ...params,
      unreadOnly: true,
    });
  },

  /**
   * Helper: Subscribe để nhận thông báo realtime (sử dụng polling hoặc WebSocket)
   * @param {Function} callback - Hàm callback khi có thông báo mới
   * @param {number} interval - Thời gian polling (ms), default 30000 (30s)
   * @returns {Function} Function để unsubscribe
   */
  subscribeToNotifications: (callback, interval = 30000) => {
    let lastUnreadCount = 0;

    const checkNotifications = async () => {
      try {
        const { data } = await notificationService.getUnreadCount();
        const currentUnreadCount = data.unreadCount || 0;

        // Nếu có thông báo mới
        if (currentUnreadCount > lastUnreadCount) {
          const notifications =
            await notificationService.getUnreadNotifications({ limit: 5 });
          callback(notifications);
        }

        lastUnreadCount = currentUnreadCount;
      } catch (error) {
        console.error("Error checking notifications:", error);
      }
    };

    // Kiểm tra ngay lập tức
    checkNotifications();

    // Sau đó polling định kỳ
    const intervalId = setInterval(checkNotifications, interval);

    // Trả về function để stop polling
    return () => clearInterval(intervalId);
  },

  /**
   * Helper: Format notification content dựa trên type
   * @param {Object} notification - Notification object
   * @returns {Object} Formatted notification với icon và color
   */
  formatNotification: (notification) => {
    const typeConfig = {
      like: {
        icon: "❤️",
        color: "text-red-500",
        bgColor: "bg-red-50",
      },
      comment: {
        icon: "💬",
        color: "text-blue-500",
        bgColor: "bg-blue-50",
      },
      follow: {
        icon: "👤",
        color: "text-green-500",
        bgColor: "bg-green-50",
      },
      mention: {
        icon: "@",
        color: "text-purple-500",
        bgColor: "bg-purple-50",
      },
      system: {
        icon: "🔔",
        color: "text-gray-500",
        bgColor: "bg-gray-50",
      },
    };

    const config = typeConfig[notification.type] || typeConfig.system;

    return {
      ...notification,
      ...config,
    };
  },

  /**
   * Helper: Tạo URL để navigate khi click vào notification
   * @param {Object} notification - Notification object
   * @returns {string} URL để navigate
   */
  getNotificationUrl: (notification) => {
    const { related_type, related_id, type, videoAuthor } = notification;

    if (!videoAuthor && (related_type === 'video' || related_type === 'comment')) {
        console.warn("⚠️ Notification missing videoAuthor:", notification);
    }

    if (type === 'follow') return `/profile/${notification.actor_id}`;
    switch (related_type) {
      case "video":
      case "comment": 
      case "mention":
        if (videoAuthor) {
            const cleanAuthorName = videoAuthor.replace(/^@/, '');

            return `/${cleanAuthorName}/video/${related_id}`;
        }
        return `/`;
      case "user":
        return `/profile/${related_id}`;
      default:
        return "/";
    }
  },
};
