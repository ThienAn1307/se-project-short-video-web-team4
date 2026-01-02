// src/frontend/src/services/settingsService.js

import axiosClient from "../utils/axiosClient";

/**
 * Service để quản lý các API calls liên quan đến Settings
 * 
 * NOTE: Các endpoint này cần được implement ở Backend.
 * Tạm thời sử dụng mock functions hoặc các endpoint có sẵn.
 */

export const settingsService = {
  /**
   * Cập nhật username
   * TODO: Backend cần endpoint PUT /api/users/:id với field username
   * @param {number} userId - ID của user
   * @param {string} username - Username mới
   */
  updateUsername: async (userId, username) => {
    const response = await axiosClient.put(`/users/${userId}`, {
      username,
    });
    return response.data;
  },

  /**
   * Đổi mật khẩu
   * TODO: Backend cần tạo endpoint PUT /api/users/password
   * @param {Object} data - { currentPassword, newPassword }
   */
  updatePassword: async (data) => {
    const response = await axiosClient.put("/users/password", data);
    return response.data;
  },

  /**
   * Lấy cài đặt riêng tư
   * TODO: Backend cần tạo endpoint GET /api/users/settings/privacy
   */
  getPrivacySettings: async () => {
    const response = await axiosClient.get("/users/settings/privacy");
    return response.data;
  },

  /**
   * Cập nhật cài đặt riêng tư
   * TODO: Backend cần tạo endpoint PUT /api/users/settings/privacy
   * @param {Object} settings - { isPrivate: boolean }
   */
  updatePrivacySettings: async (settings) => {
    const response = await axiosClient.put("/users/settings/privacy", settings);
    return response.data;
  },

  /**
   * Lấy cài đặt thông báo
   * TODO: Backend cần tạo endpoint GET /api/users/settings/notifications
   */
  getNotificationSettings: async () => {
    const response = await axiosClient.get("/users/settings/notifications");
    return response.data;
  },

  /**
   * Cập nhật cài đặt thông báo
   * TODO: Backend cần tạo endpoint PUT /api/users/settings/notifications
   * @param {Object} settings - { likes, comments, newFollowers, mentionsAndTags }
   */
  updateNotificationSettings: async (settings) => {
    const response = await axiosClient.put("/users/settings/notifications", settings);
    return response.data;
  },

  /**
   * Lấy danh sách users bị chặn
   * TODO: Backend cần tạo endpoint GET /api/users/blocked
   */
  getBlockedUsers: async () => {
    const response = await axiosClient.get("/users/blocked");
    return response.data;
  },

  /**
   * Bỏ chặn user
   * TODO: Backend cần tạo endpoint DELETE /api/users/blocked/:userId
   * @param {number} userId - ID của user cần bỏ chặn
   */
  unblockUser: async (userId) => {
    const response = await axiosClient.delete(`/users/blocked/${userId}`);
    return response.data;
  },

  /**
   * Chặn user
   * TODO: Backend cần tạo endpoint POST /api/users/blocked/:userId
   * @param {number} userId - ID của user cần chặn
   */
  blockUser: async (userId) => {
    const response = await axiosClient.post(`/users/blocked/${userId}`);
    return response.data;
  },

  /**
   * Xóa tài khoản
   * TODO: Backend cần tạo endpoint DELETE /api/users/account
   */
  deleteAccount: async () => {
    const response = await axiosClient.delete("/users/account");
    return response.data;
  },
};
