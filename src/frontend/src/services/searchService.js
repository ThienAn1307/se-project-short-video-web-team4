import axios from "axios";

const API_URL = "http://localhost:5000/api"; // Hoặc lấy từ process.env.NEXT_PUBLIC_API_URL

// Helper để lấy token (nếu bạn chưa có axios interceptor)
const getAuthHeader = () => {
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const searchService = {
  // Gọi API search tổng hợp (tương ứng với SearchController.search)
  search: async (query, type = "all", page = 1, limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/search`, {
        params: { q: query, type, page, limit },
        headers: getAuthHeader(), // Gửi token để Backend lưu lịch sử search
      });
      return response.data;
    } catch (error) {
      console.error("Search API Error:", error);
      throw error;
    }
  },

  // Gọi API lấy Trending (để hiển thị ở trang Search khi chưa tìm gì hoặc tab Top)
  getTrending: async (limit = 20) => {
    try {
      const response = await axios.get(`${API_URL}/discover/trending`, {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.error("Trending API Error:", error);
      throw error;
    }
  }
};