const likeService = require("../services/interaction.service"); // adjust if different
const commentService = require("../services/interaction.service");
const followService = require("../services/interaction.service");

// like 
exports.likePost = async (req, res) => {
    try {
        await likeService.likePost(req.user.id, req.params.postId);
        const io = req.app.get("io");
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.unlikePost = async (req, res) => {
    try {
        await likeService.unlikePost(req.user.id, req.params.postId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// comment 
exports.addComment = async (req, res) => {
    try {
        const comment = await commentService.createComment(req.user.id, req.params.postId, req.body.text);
        // optionally emit notification
        res.status(201).json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getComments = async (req, res) => {
    try {
        const list = await commentService.getComments(req.params.postId, 20, req.query.cursor || null);
        res.json(list);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// follow 
exports.followUser = async (req, res) => {
    try {
        await followService.followUser(req.user.id, req.params.userId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        await followService.unfollowUser(req.user.id, req.params.userId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
