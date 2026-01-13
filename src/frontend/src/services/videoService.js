const API_URL = "http://localhost:5000/api";
const POSTS_URL = "http://localhost:5000/api/posts";
const INTERACTIONS_URL = "http://localhost:5000/api/interactions";
const DISCOVER_URL = "http://localhost:5000/api/discover";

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
      const headers = {
        "Content-Type": "application/json",
      };

      // Thêm Authorization header nếu user đã login để backend enrich data với is_liked và is_following
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else {
        // Nếu không có token, backend sẽ trả về video công khai không kèm is_liked/is_following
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

  // Lấy danh sách video của một user cụ thể
  async getUserPosts(username, page = 1, limit = 10) {
    try {
      const token = localStorage.getItem("accessToken");
      const headers = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(
        `${POSTS_URL}/user/${username}?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers,
        }
      );
      if (!res.ok) {
        const errorText = await res.text();
        console.error("API Error:", errorText);
        throw new Error(
          `Failed to fetch user posts: ${res.status} ${res.statusText}`
        );
      }
      const responseData = await res.json();
      return responseData;
    } catch (error) {
      console.error("Error fetching user posts:", error);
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
    try {
      // View counting should work even for non-logged-in users
      // But still include auth header if available for better tracking
      const token = localStorage.getItem("accessToken");
      const headers = {
        "Content-Type": "application/json",
      };
      
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${POSTS_URL}/${postId}/views`, {
        method: "POST",
        headers,
      });
      
      if (!response.ok) {
        console.error(`Failed to increment view for post ${postId}:`, response.status);
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error("Error incrementing view:", error);
      return null;
    }
  },

  // Lấy video từ những người đã theo dõi
  async getFollowingFeed(page = 1, limit = 5) {
    try {
      const token = localStorage.getItem("accessToken");
      
      if (!token) {
        throw new Error("Authentication required for following feed");
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const res = await fetch(
        `${DISCOVER_URL}/following?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!res.ok) {
        // Nếu là 401, có thể token hết hạn
        if (res.status === 401) {
          console.warn("Token expired or invalid");
          // Không throw error, return empty data để tránh crash
          return { success: false, data: [], message: "Authentication required" };
        }
        
        const errorText = await res.text();
        console.error("API Error:", errorText);
        
        // Return empty data thay vì throw
        return { success: false, data: [], message: errorText };
      }

      const responseData = await res.json();
      return responseData;
    } catch (error) {
      console.error("Error fetching following feed:", error);
      // Return empty data thay vì throw để không crash app
      return { success: false, data: [], message: error.message };
    }
  },

  // Lấy video từ bạn bè (mutual follows)
  async getFriendsFeed(page = 1, limit = 5) {
    try {
      const token = localStorage.getItem("accessToken");
      
      if (!token) {
        throw new Error("Authentication required for friends feed");
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const res = await fetch(
        `${DISCOVER_URL}/friends?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!res.ok) {
        // Nếu là 401, có thể token hết hạn
        if (res.status === 401) {
          console.warn("Token expired or invalid");
          // Không throw error, return empty data để tránh crash
          return { success: false, data: [], message: "Authentication required" };
        }
        
        const errorText = await res.text();
        console.error("API Error:", errorText);
        
        // Return empty data thay vì throw
        return { success: false, data: [], message: errorText };
      }

      const responseData = await res.json();
      return responseData;
    } catch (error) {
      console.error("Error fetching friends feed:", error);
      // Return empty data thay vì throw để không crash app
      return { success: false, data: [], message: error.message };
    }
  },

  // Cập nhật video/post
  async updateVideo(postId, updateData) {
    try {
      const res = await fetch(`${POSTS_URL}/${postId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update video");
      }

      return await res.json();
    } catch (error) {
      console.error("Error updating video:", error);
      throw error;
    }
  },

  // Xóa video/post
  async deleteVideo(postId) {
    try {
      const res = await fetch(`${POSTS_URL}/${postId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to delete video");
      }

      return await res.json();
    } catch (error) {
      console.error("Error deleting video:", error);
      throw error;
    }
  },
};
