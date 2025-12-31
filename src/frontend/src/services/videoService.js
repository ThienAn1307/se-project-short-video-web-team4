const API_URL = "http://localhost:5000/api";
const POSTS_URL = "http://localhost:5000/posts";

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
      const res = await fetch(`${POSTS_URL}?page=${page}&limit=5&sortBy=-createdAt`, {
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
    // POST /posts/:postId/like
    return fetch(`${POSTS_URL}/${postId}/like`, {
        method: "POST",
        headers: getAuthHeaders()
    });
  },

  async unlikeVideo(postId) {
    // DELETE /posts/:postId/like
    return fetch(`${POSTS_URL}/${postId}/like`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });
  },

  async followUser(userId) {
     return fetch(`http://localhost:5000/users/${userId}/follow`, {
        method: "POST",
        headers: getAuthHeaders()
    });
  },

  async unfollowUser(userId) {
     return fetch(`http://localhost:5000/users/${userId}/follow`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });
  },
  
  async incrementView(postId) {
      return fetch(`${POSTS_URL}/${postId}/views`, { method: "POST" });
  }
};