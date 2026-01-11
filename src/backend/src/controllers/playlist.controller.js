const PlaylistService = require("../services/playlist.service");

const PlaylistController = {
    // GET /api/playlists - get user's playlists
    async getUserPlaylists(req, res) {
        try {
            const userId = req.user.id;
            const playlists = await PlaylistService.getUserPlaylists(userId);

            res.json({
                success: true,
                data: playlists,
            });
        } catch (err) {
            console.error("GET USER PLAYLISTS ERROR:", err);
            res.status(500).json({ message: err.message });
        }
    },

    // POST /api/playlists
    async createPlaylist(req, res) {
        try {
            const userId = req.user.id; // From JWT middleware
            const playlist = await PlaylistService.createPlaylist(userId, req.body);

            res.status(201).json({
                success: true,
                data: playlist,
            });
        } catch (err) {
            console.error("CREATE PLAYLIST ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },

    // GET /api/playlists/:id
    async getPlaylistById(req, res) {
        try {
            const { id } = req.params;
            const playlist = await PlaylistService.getPlaylistById(id);

            // if playlist is private, check if user is owner
            if (!playlist.is_public) {
                if (!req.user || parseInt(req.user.id) !== playlist.user_id) {
                    return res.status(403).json({
                        message: "This playlist is private"
                    });
                }
            }

            res.json({
                success: true,
                data: playlist,
            });
        } catch (err) {
            console.error("GET PLAYLIST ERROR:", err);
            if (err.message === "Playlist not found") {
                return res.status(404).json({ message: err.message });
            }
            res.status(500).json({ message: err.message });
        }
    },

    // PUT /api/playlists/:id
    async updatePlaylist(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const updatedPlaylist = await PlaylistService.updatePlaylist(id, userId, req.body);

            res.json({
                success: true,
                message: "Playlist updated successfully",
                data: updatedPlaylist,
            });
        } catch (err) {
            console.error("UPDATE PLAYLIST ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },

    // DELETE /api/playlists/:id
    async deletePlaylist(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            await PlaylistService.deletePlaylist(id, userId);

            res.json({
                success: true,
                message: "Playlist deleted successfully",
            });
        } catch (err) {
            console.error("DELETE PLAYLIST ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },

    // POST /api/playlists/:id/videos
    async addVideoToPlaylist(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const { videoId } = req.body;

            if (!videoId) {
                return res.status(400).json({ message: "videoId is required" });
            }

            const updatedPlaylist = await PlaylistService.addVideoToPlaylist(id, userId, videoId);

            res.json({
                success: true,
                message: "Video added to playlist successfully",
                data: updatedPlaylist,
            });
        } catch (err) {
            console.error("ADD VIDEO TO PLAYLIST ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },

    // DELETE /api/playlists/:id/videos/:videoId
    async removeVideoFromPlaylist(req, res) {
        try {
            const { id, videoId } = req.params;
            const userId = req.user.id;

            const updatedPlaylist = await PlaylistService.removeVideoFromPlaylist(id, userId, videoId);

            res.json({
                success: true,
                message: "Video removed from playlist successfully",
                data: updatedPlaylist,
            });
        } catch (err) {
            console.error("REMOVE VIDEO FROM PLAYLIST ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },

    // POST /api/playlists/toggle-save
    async toggleSaveVideo(req, res) {
        try {
            const userId = req.user.id;
            const { videoId } = req.body;

            if (!videoId) {
                return res.status(400).json({ message: "videoId is required" });
            }

            const result = await PlaylistService.toggleSaveVideo(userId, videoId);

            res.json({
                success: true,
                message: result.isSaved ? "Video saved successfully" : "Video unsaved successfully",
                data: result,
            });
        } catch (err) {
            console.error("TOGGLE SAVE VIDEO ERROR:", err);
            res.status(400).json({ message: err.message });
        }
    },
};

module.exports = PlaylistController;
