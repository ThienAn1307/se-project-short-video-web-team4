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
};
