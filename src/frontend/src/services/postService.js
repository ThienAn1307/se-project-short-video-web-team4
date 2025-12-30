// src/frontend/src/services/postService.js

import axiosClient from "@/utils/axiosClient";

export const postService = {
  /**
   * Tạo bài đăng mới
   * @param {Object} postData - Dữ liệu bài đăng { category_id, title, description, video_url, thumbnail_url, duration, is_public, hashtags, music }
   */
  createPost: async (postData) => {
    const response = await axiosClient.post("/posts", postData);
    return response.data;
  },

  /**
   * Lấy danh sách bài đăng với phân trang
   * @param {Object} params - { page, limit, sortBy, category_id }
   */
  getPosts: async (params = {}) => {
    const { page = 1, limit = 10, sortBy = "-createdAt", category_id } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortBy,
    });

    if (category_id) {
      queryParams.append("category_id", category_id.toString());
    }

    const response = await axiosClient.get(`/posts?${queryParams.toString()}`);
    return response.data;
  },

  /**
   * Lấy chi tiết một bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  getPostById: async (postId) => {
    const response = await axiosClient.get(`/posts/${postId}`);
    return response.data;
  },

  /**
   * Lấy danh sách bài đăng của một user
   * @param {number} userId - ID của user
   * @param {Object} params - { page, limit }
   */
  getUserPosts: async (userId, params = {}) => {
    const { page = 1, limit = 10 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/posts/user/${userId}?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Cập nhật bài đăng (chỉ owner)
   * @param {string} postId - MongoDB ObjectId của bài đăng
   * @param {Object} updateData - Dữ liệu cần cập nhật { title, description, thumbnail_url, is_public, hashtags, music }
   */
  updatePost: async (postId, updateData) => {
    const response = await axiosClient.put(`/posts/${postId}`, updateData);
    return response.data;
  },

  /**
   * Xóa bài đăng (soft delete - chỉ owner)
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  deletePost: async (postId) => {
    const response = await axiosClient.delete(`/posts/${postId}`);
    return response.data;
  },

  /**
   * Tìm kiếm bài đăng
   * @param {Object} params - { keyword, hashtag, page, limit }
   */
  searchPosts: async (params = {}) => {
    const { keyword, hashtag, page = 1, limit = 10 } = params;

    if (!keyword && !hashtag) {
      throw new Error("Please provide keyword or hashtag for search");
    }

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (keyword) queryParams.append("keyword", keyword);
    if (hashtag) queryParams.append("hashtag", hashtag);

    const response = await axiosClient.get(
      `/posts/search/posts?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Lấy bài đăng trending (hot posts)
   * @param {Object} params - { limit, category_id }
   */
  getTrendingPosts: async (params = {}) => {
    const { limit = 10, category_id } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
    });

    if (category_id) {
      queryParams.append("category_id", category_id.toString());
    }

    const response = await axiosClient.get(
      `/posts/trending/posts?${queryParams.toString()}`
    );
    return response.data;
  },

  /**
   * Like bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  likePost: async (postId) => {
    const response = await axiosClient.post(
      `/interactions/posts/${postId}/like`
    );
    return response.data;
  },

  /**
   * Unlike bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  unlikePost: async (postId) => {
    const response = await axiosClient.delete(
      `/interactions/posts/${postId}/like`
    );
    return response.data;
  },

  /**
   * Thêm comment vào bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   * @param {Object} commentData - { content, parent_comment_id (optional) }
   */
  addComment: async (postId, commentData) => {
    const response = await axiosClient.post(
      `/interactions/posts/${postId}/comments`,
      commentData
    );
    return response.data;
  },

  /**
   * Lấy danh sách comments của bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   * @param {Object} params - { page, limit }
   */
  getComments: async (postId, params = {}) => {
    const { page = 1, limit = 20 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/interactions/posts/${postId}/comments?${queryParams.toString()}`
    );
    return response.data;
  },
};
