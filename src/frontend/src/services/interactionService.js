import axiosClient from "../utils/axiosClient";

export const interactionService = {
  // --- LIKE ---
  likePost: async (postId) => {
    // router.post("/posts/:postId/like", ...) in interaction.route.js
    return await axiosClient.post(`/interactions/posts/${postId}/like`);
  },

  unlikePost: async (postId) => {
    // router.delete("/posts/:postId/like", ...) in interaction.route.js
    return await axiosClient.delete(`/interactions/posts/${postId}/like`);
  },

  // --- COMMENT ---
  getComments: async (postId) => {
    // router.get("/posts/:postId/comments", ...) in interaction.route.js
    const response = await axiosClient.get(
      `/interactions/posts/${postId}/comments`
    );
    return response.data; // Giả sử backend trả về mảng comment luôn hoặc { data: [] }
  },

  createComment: async (postId, text) => {
    // router.post("/posts/:postId/comments", ...) in interaction.route.js
    const response = await axiosClient.post(
      `/interactions/posts/${postId}/comments`,
      {
        text,
      }
    );
    return response.data;
  },

  // --- FOLLOW ---
  followUser: async (userId) => {
    // router.post("/users/:userId/follow", ...) in interaction.route.js
    return await axiosClient.post(`/interactions/users/${userId}/follow`);
  },

  unfollowUser: async (userId) => {
    // router.delete("/users/:userId/follow", ...) in interaction.route.js
    return await axiosClient.delete(`/interactions/users/${userId}/follow`);
  },

  // Check if current user is following another user
  checkFollowStatus: async (userId) => {
    // router.get("/users/:userId/following/check", ...) in interaction.route.js
    const response = await axiosClient.get(
      `/interactions/users/${userId}/following/check`
    );
    return response.data; // { isFollowing: true/false }
  },

  // Check if current user has liked a post/video
  checkLikeStatus: async (postId) => {
    // router.get("/posts/:postId/like/check", ...) in interaction.route.js
    const response = await axiosClient.get(
      `/interactions/posts/${postId}/like/check`
    );
    return response.data; // { isLiked: true/false }
  },

  // --- SHARE ---
  sharePost: async (postId, platform = "copy_link") => {
    // router.post("/posts/:postId/share", ...) in interaction.route.js
    return await axiosClient.post(`/interactions/posts/${postId}/share`, {
      platform,
    });
  },

  getPostShares: async (postId) => {
    // router.get("/posts/:postId/shares", ...) in interaction.route.js
    const response = await axiosClient.get(
      `/interactions/posts/${postId}/shares`
    );
    return response.data;
  },
};
