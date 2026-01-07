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
  }
};