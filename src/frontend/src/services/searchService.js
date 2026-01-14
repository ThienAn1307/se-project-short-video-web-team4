// src/services/searchService.js
import axiosClient from "../utils/axiosClient";

export const searchService = {
  // Gọi API search tổng hợp
  search: async (query, type = "all", page = 1, limit = 10) => {
    try {
      const response = await axiosClient.get('/search', {
        params: { q: query, type, page, limit },
      });
      return response.data;
    } catch (error) {
      console.error("Search API Error:", error);
      throw error;
    }
  },

  // Gọi API lấy Trending
  getTrending: async (limit = 20) => {
    try {
      const response = await axiosClient.get('/discover/trending', {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.error("Trending API Error:", error);
      throw error;
    }
  },

  // Lấy lịch sử tìm kiếm
  getSearchHistory: async (limit = 10, page = 1) => {
    try {
      const response = await axiosClient.get('/search/history', {
        params: { limit, page },
      });
      return response.data;
    } catch (error) {
      console.error("Get Search History API Error:", error);
      throw error;
    }
  },

  // Xóa một mục lịch sử tìm kiếm
  deleteSearchHistory: async (query) => {
    try {
      const response = await axiosClient.delete('/search/history', {
        params: { search_text: query },
      });
      return response.data;
    } catch (error) {
      console.error("Delete Search History API Error:", error);
      throw error;
    }
  },

  // Xóa toàn bộ lịch sử tìm kiếm
  clearSearchHistory: async () => {
    try {
      const response = await axiosClient.delete('/search/history/clear');
      return response.data;
    } catch (error) {
      console.error("Clear Search History API Error:", error);
      throw error;
    }
  },

  // Tìm kiếm users cho @mention autocomplete
  searchUsersForMention: async (query, limit = 10) => {
    try {
      const response = await axiosClient.get('/search/users', {
        params: { q: query, limit },
      });
      return response.data;
    } catch (error) {
      console.error("Search Users for Mention API Error:", error);
      throw error;
    }
  }
};