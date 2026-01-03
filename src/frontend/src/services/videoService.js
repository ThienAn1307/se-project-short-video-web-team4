const API_URL = "http://localhost:5000/api";
const POSTS_URL = "http://localhost:5000/api/posts";
const INTERACTIONS_URL = "http://localhost:5000/api/interactions";

const getAuthHeaders = () => {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export const videoService = {
  // Lấy danh sách video (Feed)
  async getFeed(page = 1) {
    try {
      const token = localStorage.getItem("accessToken");
      console.log("🔍 videoService.getFeed - Token present:", !!token);
      const headers = {
        "Content-Type": "application/json",
      };

      // Thêm Authorization header nếu user đã login để backend enrich data với is_liked và is_following
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        console.log(
          "🔍 videoService.getFeed - Sending with Authorization header"
        );
      } else {
        console.log("🔍 videoService.getFeed - No token, sending without auth");
      }

      const res = await fetch(
        `${POSTS_URL}?page=${page}&limit=5&sortBy=-createdAt`,
        {
          method: "GET",
          headers,
        }
      );

      if (!res.ok) {
        const errorText = await res.text();
        console.error("API Error:", errorText);
        throw new Error(
          `Failed to fetch videos: ${res.status} ${res.statusText}`
        );
      }

      const responseData = await res.json();
      return responseData; // Trả về toàn bộ object (message, data, pagination)
    } catch (error) {
      console.error("Error fetching feed:", error);
      throw error;
    }
  },

  async likeVideo(postId) {
    // POST /api/interactions/posts/:postId/like
    return fetch(`${INTERACTIONS_URL}/posts/${postId}/like`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
  },

  async unlikeVideo(postId) {
    // DELETE /api/interactions/posts/:postId/like
    return fetch(`${INTERACTIONS_URL}/posts/${postId}/like`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
  },

  async followUser(userId) {
    return fetch(`${INTERACTIONS_URL}/users/${userId}/follow`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
  },

  async unfollowUser(userId) {
    return fetch(`${INTERACTIONS_URL}/users/${userId}/follow`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
  },

  async incrementView(postId) {
    return fetch(`${POSTS_URL}/${postId}/views`, { method: "POST" });
  },
};
