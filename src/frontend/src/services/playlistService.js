// src/frontend/src/services/playlistService.js

import axiosClient from "../utils/axiosClient";

export const playlistService = {
  /**
   * Toggle save/unsave video (auto creates "Saved Videos" playlist)
   * @param {string} videoId - MongoDB ObjectId of the video
   */
  toggleSaveVideo: async (videoId) => {
    const response = await axiosClient.post("/playlists/toggle-save", {
      videoId,
    });
    return response.data;
  },

  /**
   * Get all playlists of current user
   */
  getUserPlaylists: async () => {
    const response = await axiosClient.get("/playlists");
    return response.data;
  },

  /**
   * Add video to specific playlist
   * @param {string} playlistId - Playlist ID
   * @param {string} videoId - Video ID
   */
  addVideoToPlaylist: async (playlistId, videoId) => {
    const response = await axiosClient.post(`/playlists/${playlistId}/videos`, {
      videoId,
    });
    return response.data;
  },

  /**
   * Remove video from specific playlist
   * @param {string} playlistId - Playlist ID
   * @param {string} videoId - Video ID
   */
  removeVideoFromPlaylist: async (playlistId, videoId) => {
    const response = await axiosClient.delete(
      `/playlists/${playlistId}/videos/${videoId}`
    );
    return response.data;
  },
};
