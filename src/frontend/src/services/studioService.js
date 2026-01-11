// src/frontend/src/services/studioService.js

import axiosClient from "../utils/axiosClient";

export const studioService = {
  /**
   * Lấy thống kê analytics cho studio dashboard
   * @param {number} days - Số ngày lấy dữ liệu (default 7)
   */
  getStudioStats: async (days = 7) => {
    const response = await axiosClient.get(`/studio/stats?days=${days}`);
    return response.data.data;
  },

  /**
   * Lấy bài đăng gần đây của user hiện tại
   * @param {number} limit - Số lượng bài đăng
   */
  getRecentPosts: async (limit = 10) => {
    const response = await axiosClient.get(
      `/studio/recent-posts?limit=${limit}`
    );
    return response.data.data;
  },

  /**
   * Lấy comments gần đây trên videos của user
   * @param {number} limit - Số lượng comments
   */
  getRecentComments: async (limit = 10) => {
    const response = await axiosClient.get(
      `/studio/recent-comments?limit=${limit}`
    );
    return response.data.data;
  },

  /**
   * Lấy trending videos
   * @param {number} limit - Số lượng videos
   */
  getTrendingVideos: async (limit = 10) => {
    const response = await axiosClient.get(
      `/posts/trending/posts?limit=${limit}`
    );
    return response.data.data;
  },

  /**
   * Lấy tất cả bài đăng trong studio với filtering, search và pagination
   * @param {object} params - Query parameters
   */
  getStudioPosts: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.status) queryParams.append('status', params.status);
    if (params.privacy) queryParams.append('privacy', params.privacy);
    if (params.search) queryParams.append('search', params.search);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await axiosClient.get(
      `/studio/posts?${queryParams.toString()}`
    );
    return response.data.data;
  },

  /**
   * Lấy tất cả comments với filtering, search và pagination
   * @param {object} params - Query parameters
   */
  getStudioComments: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.search) queryParams.append('search', params.search);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    if (params.minFollowers !== undefined && params.minFollowers !== null) {
      queryParams.append('minFollowers', params.minFollowers);
    }

    const response = await axiosClient.get(
      `/studio/comments?${queryParams.toString()}`
    );
    return response.data.data;
  },

  /**
   * Xóa comment (soft delete)
   * @param {string} commentId - ID của comment cần xóa
   */
  deleteComment: async (commentId) => {
    const response = await axiosClient.delete(
      `/interactions/comments/${commentId}`
    );
    return response.data;
  },
};
