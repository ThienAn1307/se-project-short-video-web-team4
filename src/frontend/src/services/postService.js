// src/frontend/src/services/postService.js

import axiosClient from "../utils/axiosClient";

export const postService = {
  /**
   * Tạo bài đăng mới
   * @param {Object} postData - Dữ liệu bài đăng { category_id, title, description, video_url, thumbnail_url, duration, privacy, hashtags, images }
   */
  createPost: async (postData) => {
    const response = await axiosClient.post("/posts", postData);
    // Backend trả về: { message: "Post created successfully", data: newPost }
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
    // Backend trả về: { message, data: posts, pagination: {...} }
    return response;
  },

  /**
   * Lấy chi tiết một bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  getPostById: async (postId) => {
    const response = await axiosClient.get(`/posts/${postId}`);
    // Backend trả về: { message: "Post retrieved successfully", data: post }
    return response;
  },

  /**
   * Lấy danh sách bài đăng của một user (by username)
   * @param {string} username - Username cần lấy bài đăng
   * @param {Object} params - { page, limit }
   */
  getUserPosts: async (username, params = {}) => {
    const { page = 1, limit = 10 } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await axiosClient.get(
      `/posts/user/${username}?${queryParams.toString()}`
    );
    // Backend trả về: { message, data: posts, pagination: {...} }
    return response;
  },

  /**
   * Cập nhật bài đăng (chỉ owner)
   * @param {string} postId - MongoDB ObjectId của bài đăng
   * @param {Object} updateData - Dữ liệu cần cập nhật { title, description, thumbnail_url, is_public, hashtags }
   */
  updatePost: async (postId, updateData) => {
    const response = await axiosClient.put(`/posts/${postId}`, updateData);
    return response;
  },

  /**
   * Xóa bài đăng (soft delete - chỉ owner)
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  deletePost: async (postId) => {
    const response = await axiosClient.delete(`/posts/${postId}`);
    return response;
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
    return response;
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
    return response;
  },

  /**
   * Like bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  likePost: async (postId) => {
    const response = await axiosClient.post(
      `/interactions/posts/${postId}/like`
    );
    return response;
  },

  /**
   * Unlike bài đăng
   * @param {string} postId - MongoDB ObjectId của bài đăng
   */
  unlikePost: async (postId) => {
    const response = await axiosClient.delete(
      `/interactions/posts/${postId}/like`
    );
    return response;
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
    return response;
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
    return response;
  },

  /**
   * Like một comment
   * @param {string} commentId - MongoDB ObjectId của comment
   */
  likeComment: async (commentId) => {
    const response = await axiosClient.post(
      `/interactions/comments/${commentId}/like`
    );
    return response;
  },

  /**
   * Unlike một comment
   * @param {string} commentId - MongoDB ObjectId của comment
   */
  unlikeComment: async (commentId) => {
    const response = await axiosClient.delete(
      `/interactions/comments/${commentId}/like`
    );
    return response;
  },
};
