// src/frontend/src/services/settingsService.js

import axiosClient from "../utils/axiosClient";

/**
 * Settings Service
 * 
 * Service để quản lý các API calls liên quan đến cài đặt người dùng.
 * Tất cả các endpoint đều yêu cầu authentication (JWT token).
 * 
 * Backend API: /api/users/settings/*
 * Authentication: Bearer token (tự động thêm bởi axiosClient)
 */

export const settingsService = {
  /**
   * Cập nhật username
   * 
   * @param {number} userId - ID của user
   * @param {string} username - Username mới (3-30 ký tự, chỉ chữ, số, underscore)
   * @returns {Promise<Object>} Response với user data đã cập nhật
   * @throws {Error} Nếu username đã tồn tại hoặc không hợp lệ
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "Profile updated successfully",
   *   data: { user_id, username, display_name, ... }
   * }
   */
  updateUsername: async (userId, username) => {
    const response = await axiosClient.put(`/users/${userId}`, {
      username,
    });
    return response.data;
  },

  /**
   * Đổi mật khẩu
   * 
   * @param {Object} data - Dữ liệu đổi mật khẩu
   * @param {string} data.currentPassword - Mật khẩu hiện tại
   * @param {string} data.newPassword - Mật khẩu mới (tối thiểu 6 ký tự, có chữ và số)
   * @returns {Promise<Object>} Response xác nhận thành công
   * @throws {Error} Nếu mật khẩu hiện tại sai hoặc mật khẩu mới không hợp lệ
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "Password updated successfully"
   * }
   */
  updatePassword: async (data) => {
    const response = await axiosClient.put("/users/password", data);
    return response.data;
  },

  /**
   * Lấy cài đặt riêng tư
   * 
   * @returns {Promise<Object>} Cài đặt riêng tư hiện tại
   * 
   * Response format:
   * {
   *   success: true,
   *   data: {
   *     isPrivate: boolean
   *   }
   * }
   */
  getPrivacySettings: async () => {
    const response = await axiosClient.get("/users/settings/privacy");
    return response.data;
  },

  /**
   * Cập nhật cài đặt riêng tư
   * 
   * @param {Object} settings - Cài đặt riêng tư
   * @param {boolean} settings.isPrivate - true = tài khoản riêng tư, false = công khai
   * @returns {Promise<Object>} Cài đặt đã cập nhật
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "Privacy settings updated",
   *   data: {
   *     isPrivate: boolean
   *   }
   * }
   */
  updatePrivacySettings: async (settings) => {
    const response = await axiosClient.put("/users/settings/privacy", settings);
    return response.data;
  },

  /**
   * Lấy cài đặt thông báo
   * 
   * @returns {Promise<Object>} Cài đặt thông báo hiện tại
   * 
   * Response format:
   * {
   *   success: true,
   *   data: {
   *     likes: boolean,
   *     comments: boolean,
   *     newFollowers: boolean,
   *     mentionsAndTags: boolean
   *   }
   * }
   */
  getNotificationSettings: async () => {
    const response = await axiosClient.get("/users/settings/notifications");
    return response.data;
  },

  /**
   * Cập nhật cài đặt thông báo
   * 
   * @param {Object} settings - Cài đặt thông báo (có thể cập nhật một hoặc nhiều trường)
   * @param {boolean} [settings.likes] - Thông báo khi có người like
   * @param {boolean} [settings.comments] - Thông báo khi có người comment
   * @param {boolean} [settings.newFollowers] - Thông báo khi có người follow
   * @param {boolean} [settings.mentionsAndTags] - Thông báo khi được mention/tag
   * @returns {Promise<Object>} Cài đặt đã cập nhật
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "Notification settings updated",
   *   data: {
   *     likes: boolean,
   *     comments: boolean,
   *     newFollowers: boolean,
   *     mentionsAndTags: boolean
   *   }
   * }
   */
  updateNotificationSettings: async (settings) => {
    const response = await axiosClient.put("/users/settings/notifications", settings);
    return response.data;
  },

  /**
   * Lấy danh sách users bị chặn
   * 
   * @returns {Promise<Object>} Danh sách users bị chặn
   * 
   * Response format:
   * {
   *   success: true,
   *   data: [
   *     {
   *       id: number,
   *       username: string,
   *       display_name: string,
   *       avatar_url: string
   *     }
   *   ]
   * }
   */
  getBlockedUsers: async () => {
    const response = await axiosClient.get("/users/blocked");
    return response.data;
  },

  /**
   * Bỏ chặn user
   * 
   * @param {number} userId - ID của user cần bỏ chặn
   * @returns {Promise<Object>} Response xác nhận thành công
   * @throws {Error} Nếu user không có trong danh sách bị chặn
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "User unblocked successfully"
   * }
   */
  unblockUser: async (userId) => {
    const response = await axiosClient.delete(`/users/blocked/${userId}`);
    return response.data;
  },

  /**
   * Chặn user
   * 
   * @param {number} userId - ID của user cần chặn
   * @returns {Promise<Object>} Response xác nhận thành công
   * @throws {Error} Nếu user đã bị chặn hoặc không tồn tại
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "User blocked successfully"
   * }
   */
  blockUser: async (userId) => {
    const response = await axiosClient.post(`/users/blocked/${userId}`);
    return response.data;
  },

  /**
   * Xóa tài khoản (Soft Delete)
   * 
   * ⚠️ CẢNH BÁO: Hành động này sẽ vô hiệu hóa tài khoản vĩnh viễn!
   * - User không thể đăng nhập
   * - is_active được set thành false
   * - Email và username được prefix với "deleted_"
   * 
   * @returns {Promise<Object>} Response xác nhận thành công
   * 
   * Response format:
   * {
   *   success: true,
   *   message: "Account deleted successfully"
   * }
   */
  deleteAccount: async () => {
    const response = await axiosClient.delete("/users/account");
    return response.data;
  },

  /**
   * Cập nhật thông tin chi tiết hồ sơ
   * @param {number} userId
   * @param {Object} data - { full_name, phone_number, birth_date, gender, address, ... }
   */
  updateProfileDetails: async (userId, data) => {
    // Gọi reuse endpoint cập nhật user hiện có
    const response = await axiosClient.put(`/users/${userId}`, data);
    return response.data;
  },

  /**
   * Send OTP to email for verification
   * @param {string} email - Email address to verify
   */
  sendEmailVerificationOTP: async (email) => {
    const response = await axiosClient.post("/users/email/send-otp", { email });
    return response.data;
  },

  /**
   * Verify OTP code
   * @param {string} otp - 6-digit OTP code
   */
  verifyEmailOTP: async (otp) => {
    const response = await axiosClient.post("/users/email/verify-otp", { otp });
    return response.data;
  },

  /**
   * Update user profile information (display_name, bio, email)
   * @param {Object} profileData - Profile data to update
   */
  updateUserProfile: async (profileData) => {
    const response = await axiosClient.put("/users/profile", profileData);
    return response.data;
  },
};
