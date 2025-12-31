// src/frontend/src/services/messageService.js

import axiosClient from "../utils/axiosClient";

export const messageService = {
  /**
   * Tạo hoặc lấy conversation giữa users
   * @param {Object} data - { participantIds: [userId1, userId2] }
   */
  createOrGetConversation: async (data) => {
    const response = await axiosClient.post("/messaging/conversations", data);
    return response.data;
  },

  /**
   * Lấy danh sách conversations của user hiện tại
   * @param {Object} params - { limit, cursor }
   */
  getConversations: async (params = {}) => {
    const { limit = 20, cursor } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
    });

    if (cursor) {
      queryParams.append("cursor", cursor);
    }

    const response = await axiosClient.get(
      `/messaging/conversations?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Lấy danh sách messages trong một conversation
   * @param {string} conversationId - MongoDB ObjectId của conversation
   * @param {Object} params - { limit, cursor }
   */
  getMessages: async (conversationId, params = {}) => {
    const { limit = 50, cursor } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
    });

    if (cursor) {
      queryParams.append("cursor", cursor);
    }

    const response = await axiosClient.get(
      `/messaging/conversations/${conversationId}/messages?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Gửi message trong conversation
   * @param {string} conversationId - MongoDB ObjectId của conversation
   * @param {Object} messageData - { text, attachments }
   */
  sendMessage: async (conversationId, messageData) => {
    const response = await axiosClient.post(
      `/messaging/conversations/${conversationId}/messages`,
      messageData
    );
    return response.data;
  },

  /**
   * Đánh dấu messages đã đọc
   * @param {string} conversationId - MongoDB ObjectId của conversation
   */
  markMessagesAsRead: async (conversationId) => {
    const response = await axiosClient.post(
      `/messaging/conversations/${conversationId}/read`
    );
    return response.data;
  },

  /**
   * Helper: Gửi tin nhắn văn bản đơn giản
   * @param {string} conversationId - MongoDB ObjectId của conversation
   * @param {string} text - Nội dung tin nhắn
   */
  sendTextMessage: async (conversationId, text) => {
    return messageService.sendMessage(conversationId, {
      text,
      attachments: [],
    });
  },

  /**
   * Helper: Gửi tin nhắn có đính kèm
   * @param {string} conversationId - MongoDB ObjectId của conversation
   * @param {string} text - Nội dung tin nhắn
   * @param {Array} attachments - Danh sách đính kèm [{ type: 'image/video', url: '...' }]
   */
  sendMessageWithAttachments: async (conversationId, text, attachments) => {
    return messageService.sendMessage(conversationId, { text, attachments });
  },

  /**
   * Helper: Tạo conversation 1-1 với user khác
   * @param {number} otherUserId - ID của user khác
   */
  createDirectConversation: async (otherUserId) => {
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    const currentUserId = currentUser.user_id;

    if (!currentUserId) {
      throw new Error("User not authenticated");
    }

    return messageService.createOrGetConversation({
      participantIds: [currentUserId, otherUserId],
    });
  },

  /**
   * Helper: Tạo group conversation
   * @param {Array} userIds - Danh sách user IDs tham gia group
   */
  createGroupConversation: async (userIds) => {
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    const currentUserId = currentUser.user_id;

    if (!currentUserId) {
      throw new Error("User not authenticated");
    }

    // Thêm current user vào danh sách nếu chưa có
    const participantIds = userIds.includes(currentUserId)
      ? userIds
      : [currentUserId, ...userIds];

    return messageService.createOrGetConversation({
      participantIds,
    });
  },
};
