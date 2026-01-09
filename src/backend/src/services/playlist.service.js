const Playlist = require("../models/Playlist_mongo");
const Video = require("../models/Video_mongo");
const mongoose = require("mongoose");

const PlaylistService = {
    // create playlist
    async createPlaylist(userId, data) {
        const { name, description, is_public, thumbnail_url } = data;

        const newPlaylist = new Playlist({
            user_id: userId,
            name,
            description,
            is_public: is_public || false,
            thumbnail_url,
            videos: [],
        });

        return await newPlaylist.save();
    },

    // get playlist by id
    async getPlaylistById(playlistId) {
        // Validate ID format
        if (!mongoose.Types.ObjectId.isValid(playlistId)) {
            throw new Error("Invalid playlist ID");
        }

        const playlist = await Playlist.findById(playlistId).populate({
            path: "videos.video_id",
            select: "title thumbnail_url duration views_count", // Select fields to display
        });

        if (!playlist) {
            throw new Error("Playlist not found");
        }

        return playlist;
    },

    // update playlist
    async updatePlaylist(playlistId, userId, data) {
        if (!mongoose.Types.ObjectId.isValid(playlistId)) {
            throw new Error("Invalid playlist ID");
        }

        const playlist = await Playlist.findOne({
            _id: playlistId,
            user_id: userId,
        });

        if (!playlist) {
            throw new Error("Playlist not found or you do not have permission");
        }

        const allowedUpdates = ["name", "description", "is_public", "thumbnail_url"];

        // Chỉ cập nhật các field cho phép
        Object.keys(data).forEach((key) => {
            if (allowedUpdates.includes(key)) {
                playlist[key] = data[key];
            }
        });

        return await playlist.save();
    },

    // delete playlist
    async deletePlaylist(playlistId, userId) {
        if (!mongoose.Types.ObjectId.isValid(playlistId)) {
            throw new Error("Invalid playlist ID");
        }

        const result = await Playlist.findOneAndDelete({
            _id: playlistId,
            user_id: userId,
        });

        if (!result) {
            throw new Error("Playlist not found or you do not have permission");
        }

        return result;
    },

    // add video to playlist
    async addVideoToPlaylist(playlistId, userId, videoId) {
        if (!mongoose.Types.ObjectId.isValid(playlistId)) {
            throw new Error("Invalid playlist ID");
        }

        if (!mongoose.Types.ObjectId.isValid(videoId)) {
            throw new Error("Invalid video ID");
        }

        const playlist = await Playlist.findOne({
            _id: playlistId,
            user_id: userId,
        });

        if (!playlist) {
            throw new Error("Playlist not found or you do not have permission");
        }

        // check if video exists
        const video = await Video.findById(videoId);
        if (!video) {
            throw new Error("Video not found");
        }

        // check if video already in playlist
        const isVideoInPlaylist = playlist.videos.some(
            (item) => item.video_id.toString() === videoId
        );

        if (isVideoInPlaylist) {
            throw new Error("Video already in playlist");
        }

        playlist.videos.push({
            video_id: videoId,
            added_at: new Date(),
        });

        return await playlist.save();
    },

    // get user playlists
    async getUserPlaylists(userId) {
        return await Playlist.find({ user_id: userId }).sort({ createdAt: -1 });
    },

    // remove video from playlist
    async removeVideoFromPlaylist(playlistId, userId, videoId) {
        if (!mongoose.Types.ObjectId.isValid(playlistId)) {
            throw new Error("Invalid playlist ID");
        }

        if (!mongoose.Types.ObjectId.isValid(videoId)) {
            throw new Error("Invalid video ID");
        }

        const playlist = await Playlist.findOne({
            _id: playlistId,
            user_id: userId,
        });

        if (!playlist) {
            throw new Error("Playlist not found or you do not have permission");
        }

        // Remove video from playlist
        playlist.videos = playlist.videos.filter(
            (item) => item.video_id.toString() !== videoId
        );

        return await playlist.save();
    },

    // toggle save video (auto create "Saved Videos" playlist if needed)
    async toggleSaveVideo(userId, videoId) {
        if (!mongoose.Types.ObjectId.isValid(videoId)) {
            throw new Error("Invalid video ID");
        }

        // Check if video exists
        const video = await Video.findById(videoId);
        if (!video) {
            throw new Error("Video not found");
        }

        // Find or create "Saved Videos" playlist
        let savedPlaylist = await Playlist.findOne({
            user_id: userId,
            name: "Saved Videos",
        });

        if (!savedPlaylist) {
            // Create default "Saved Videos" playlist
            savedPlaylist = new Playlist({
                user_id: userId,
                name: "Saved Videos",
                description: "Videos I saved",
                is_public: false,
                videos: [],
            });
            await savedPlaylist.save();
        }

        // Check if video already in playlist
        const videoIndex = savedPlaylist.videos.findIndex(
            (item) => item.video_id.toString() === videoId
        );

        let isSaved;
        if (videoIndex !== -1) {
            // Video exists, remove it (unsave)
            savedPlaylist.videos.splice(videoIndex, 1);
            isSaved = false;
            
            // Decrement saves_count in Video - ensure it doesn't go below 0
            await Video.updateOne(
                { _id: videoId },
                { $inc: { saves_count: -1 } }
            );
            // Ensure saves_count doesn't go negative
            await Video.updateOne(
                { _id: videoId, saves_count: { $lt: 0 } },
                { $set: { saves_count: 0 } }
            );
        } else {
            // Video doesn't exist, add it (save)
            savedPlaylist.videos.push({
                video_id: videoId,
                added_at: new Date(),
            });
            isSaved = true;
            
            // Increment saves_count in Video - initialize if undefined
            await Video.updateOne(
                { _id: videoId },
                { $inc: { saves_count: 1 } }
            );
        }

        await savedPlaylist.save();

        return {
            isSaved,
            playlist: savedPlaylist,
        };
    }
};

module.exports = PlaylistService;
