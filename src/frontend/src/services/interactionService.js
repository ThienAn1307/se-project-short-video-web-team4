import axiosClient from '../utils/axiosClient';

export const interactionService = {
  // --- LIKE ---
  likePost: async (postId) => {
    // router.post("/posts/:postId/like", ...)
    return await axiosClient.post(`/posts/${postId}/like`);
  },
  
  unlikePost: async (postId) => {
    // router.delete("/posts/:postId/like", ...)
    return await axiosClient.delete(`/posts/${postId}/like`);
  },

  // --- COMMENT ---
  getComments: async (postId) => {
    // router.get("/posts/:postId/comments", ...)
    const response = await axiosClient.get(`/posts/${postId}/comments`);
    return response.data; // Giả sử backend trả về mảng comment luôn hoặc { data: [] }
  },

  createComment: async (postId, text) => {
    // router.post("/posts/:postId/comments", ...)
    const response = await axiosClient.post(`/posts/${postId}/comments`, { text });
    return response.data;
  },

  // --- FOLLOW ---
  followUser: async (userId) => {
    // router.post("/users/:userId/follow", ...)
    return await axiosClient.post(`/users/${userId}/follow`);
  },

  unfollowUser: async (userId) => {
    // router.delete("/users/:userId/follow", ...)
    return await axiosClient.delete(`/users/${userId}/follow`);
  }
};