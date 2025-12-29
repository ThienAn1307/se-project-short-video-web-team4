import axios from 'axios';
const API_URL = "http://localhost:5000/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
    };
};

export const videoService = {
  // Lấy danh sách video (Feed)
  async getFeed(page = 1) {
    try {
      const res = await fetch(`${API_URL}/posts?page=${page}&limit=5&sortBy=-createdAt`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        // Không cần Authorization header cho public feed, 
        // trừ khi bạn muốn check trạng thái "đã like" (sẽ nâng cấp sau)
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("API Error:", errorText);
        throw new Error(`Failed to fetch videos: ${res.status} ${res.statusText}`);
      }

      const responseData = await res.json();
      return responseData; // Trả về toàn bộ object (message, data, pagination)
    } catch (error) {
      console.error("Error fetching feed:", error);
      throw error;
    }
  },

  async likeVideo(postId) {
    // POST /api/posts/:postId/like
    return fetch(`${API_URL}/posts/${postId}/like`, {
        method: "POST",
        headers: getAuthHeaders()
    });
  },

  async unlikeVideo(postId) {
    // DELETE /api/posts/:postId/like
    return fetch(`${API_URL}/posts/${postId}/like`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });
  },

  async followUser(userId) {
     return fetch(`${API_URL}/users/${userId}/follow`, {
        method: "POST",
        headers: getAuthHeaders()
    });
  },

  async unfollowUser(userId) {
     return fetch(`${API_URL}/users/${userId}/follow`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });
  },
  
  async incrementView(postId) {
      return fetch(`${API_URL}/posts/${postId}/views`, { method: "POST" });
  }
};