const express = require("express");
const router = express.Router();
const PlaylistController = require("../controllers/playlist.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const optionalAuthMiddleware = require("../middlewares/optional.auth.middleware");

// GET /api/playlists - get user's playlists
router.get("/", authMiddleware, PlaylistController.getUserPlaylists);

// POST /api/playlists - create playlist
router.post("/", authMiddleware, PlaylistController.createPlaylist);

// GET /api/playlists/:id - get playlist by id
router.get("/:id", optionalAuthMiddleware, PlaylistController.getPlaylistById);

// PUT /api/playlists/:id - update playlist
router.put("/:id", authMiddleware, PlaylistController.updatePlaylist);

// DELETE /api/playlists/:id - delete playlist
router.delete("/:id", authMiddleware, PlaylistController.deletePlaylist);

// POST /api/playlists/:id/videos - add video to playlist
router.post("/:id/videos", authMiddleware, PlaylistController.addVideoToPlaylist);

// DELETE /api/playlists/:id/videos/:videoId - remove video from playlist
router.delete("/:id/videos/:videoId", authMiddleware, PlaylistController.removeVideoFromPlaylist);

// POST /api/playlists/toggle-save - toggle save video (auto create "Saved" playlist if needed)
router.post("/toggle-save", authMiddleware, PlaylistController.toggleSaveVideo);

module.exports = router;
