// src/frontend/src/services/userService.js

import axiosClient from "../utils/axiosClient";

export const userService = {
  // Lưu video vào lịch sử xem
  addToWatchHistory: async (videoId, duration = 0, percentage = 0) => {
    return await axiosClient.post('/users/history', { 
        videoId, 
        duration, 
        percentage 
    });
  },

  // Lấy lịch sử xem video
  getWatchHistory: async (page = 1, limit = 20) => {
    try {
      const response = await axiosClient.get('/users/me/history', {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      console.error("Get Watch History Error:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin profile của user
   * @param {number} userId - ID của user
   */
  getUserProfile: async (userId) => {
    const response = await axiosClient.get(`/users/${userId}`);
    return response.data;
  },

  /**
   * Cập nhật profile của user (yêu cầu authentication)
   * @param {number} userId - ID của user
   * @param {Object} updateData - { display_name, bio, avatar_url, email }
   */
  updateProfile: async (userId, updateData) => {
    const response = await axiosClient.put(`/users/${userId}`, updateData);
    return response.data;
  },

  /**
   * Tìm kiếm users
   * @param {Object} params - { keyword, page, limit }
   */
  searchUsers: async (params = {}) => {
    const { keyword, page = 1, limit = 10 } = params;

    if (!keyword) {
      throw new Error("Keyword is required for search");
    }

    const queryParams = new URLSearchParams({
      keyword,
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/search?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Lấy danh sách videos của user
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getUserVideos: async (userId, params = {}) => {
    const { page = 1, limit = 10 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/${userId}/videos?${queryParams.toString()}`
    );
    // Backend trả về: { success: true, data: { videos: [...], page, limit, total, pages } }
    return response.data.data; // Trả về object { videos, page, limit, total, pages }
  },

  /**
   * Lấy danh sách videos mà user đã like
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getUserLikedVideos: async (userId, params = {}) => {
    const { page = 1, limit = 20 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/${userId}/liked-videos?${queryParams.toString()}`
    );
    // Backend trả về: { success: true, data: { videos: [...], page, limit, total, pages } }
    return response.data.data; // Trả về object { videos, page, limit, total, pages }
  },

  /**
   * Lấy danh sách videos mà user đã save vào playlist
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getUserSavedVideos: async (userId, params = {}) => {
    const { page = 1, limit = 50 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/${userId}/saved-videos?${queryParams.toString()}`
    );
    // Backend trả về: { success: true, data: { videos: [...], page, limit, total, pages } }
    return response.data.data; // Trả về object { videos, page, limit, total, pages }
  },

  /**
   * Lấy danh sách followers của user
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getFollowers: async (userId, params = {}) => {
    const { page = 1, limit = 20 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/${userId}/followers?${queryParams.toString()}`
    );
    // Backend trả về: { success: true, data: { followers: [...], page, limit, total, pages } }
    return response.data.data; // Trả về object { followers, page, limit, total, pages }
  },

  /**
   * Lấy danh sách following của user
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getFollowing: async (userId, params = {}) => {
    const { page = 1, limit = 20 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/users/${userId}/following?${queryParams.toString()}`
    );
    // Backend trả về: { success: true, data: { following: [...], page, limit, total, pages } }
    return response.data.data; // Trả về object { following, page, limit, total, pages }
  },

  /**
   * Follow user (yêu cầu authentication)
   * @param {number} userId - ID của user cần follow
   */
  followUser: async (userId) => {
    const response = await axiosClient.post(
      `/interactions/users/${userId}/follow`
    );
    return response.data;
  },

  /**
   * Unfollow user (yêu cầu authentication)
   * @param {number} userId - ID của user cần unfollow
   */
  unfollowUser: async (userId) => {
    const response = await axiosClient.delete(
      `/interactions/users/${userId}/follow`
    );
    return response.data;
  },

  /**
   * Lấy thông tin user hiện tại từ localStorage
   */
  getCurrentUser: () => {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          return JSON.parse(userStr);
        } catch (error) {
          console.error("Error parsing user data:", error);
          return null;
        }
      }
    }
    return null;
  },

  /**
   * Cập nhật thông tin user trong localStorage
   * @param {Object} userData - Thông tin user mới
   */
  updateLocalUser: (userData) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(userData));
    }
  },

  /**
   * Xóa thông tin user khỏi localStorage
   */
  clearLocalUser: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
  },

  /**
   * Block user (yêu cầu authentication)
   * @param {number} userId - ID của user cần block
   */
  blockUser: async (userId) => {
    const response = await axiosClient.post(`/users/${userId}/block`);
    return response.data;
  },

  /**
   * Kiểm tra trạng thái block (yêu cầu authentication)
   * @param {number} userId - ID của user cần kiểm tra
   */
  checkBlockStatus: async (userId) => {
    const response = await axiosClient.get(`/users/${userId}/block/check`);
    return response.data;
  },
};
