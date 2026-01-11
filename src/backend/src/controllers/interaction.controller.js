const likeService = require("../services/interaction.service"); // adjust if different
const commentService = require("../services/interaction.service");
const followService = require("../services/interaction.service");

// like
exports.likePost = async (req, res) => {
  try {
    await likeService.likePost(req.user.id, req.params.postId, req.app);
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
    const { content, text, parent_comment_id } = req.body;
    const commentText = content || text; // Support both 'content' and 'text'
    
    if (!commentText || !commentText.trim()) {
      return res.status(400).json({ error: "Comment content is required" });
    }
    
    const comment = await commentService.createComment(
      req.user.id,
      req.params.postId,
      commentText,
      req.app,
      parent_comment_id
    );
    
    res.status(201).json(comment);
  } catch (err) {
    console.error("ADD COMMENT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getComments = async (req, res) => {
  try {
    const userId = req.user?.id; // Optional - for checking isLiked status
    const list = await commentService.getComments(
      req.params.postId,
      20,
      req.query.cursor || null,
      userId
    );
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// delete comment
exports.deleteComment = async (req, res) => {
  try {
    const result = await commentService.deleteComment(req.user.id, req.params.commentId);
    res.json({ 
      success: true, 
      message: result.message,
      deletedCount: result.deletedCount 
    });
  } catch (err) {
    console.error("DELETE COMMENT ERROR:", err);
    if (err.message.includes("Unauthorized") || err.message.includes("not found")) {
      res.status(403).json({ error: err.message });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
};

// like comment
exports.likeComment = async (req, res) => {
  try {
    await commentService.likeComment(req.user.id, req.params.commentId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// unlike comment
exports.unlikeComment = async (req, res) => {
  try {
    await commentService.unlikeComment(req.user.id, req.params.commentId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// follow
exports.followUser = async (req, res) => {
  try {
    await followService.followUser(req.user.id, req.params.userId, req.app);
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

// Check following status
exports.checkFollowing = async (req, res) => {
  try {
    const isFollowing = await followService.checkFollowing(
      req.user.id,
      req.params.userId
    );
    res.json({ isFollowing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get followers list
exports.getFollowers = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await followService.getFollowers(
      req.params.userId,
      parseInt(limit),
      parseInt(offset)
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get following list
exports.getFollowing = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await followService.getFollowing(
      req.params.userId,
      parseInt(limit),
      parseInt(offset)
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Check if user has liked a post
exports.checkLikeStatus = async (req, res) => {
  try {
    const isLiked = await likeService.checkUserLikedPost(
      req.user.id,
      req.params.postId
    );
    res.json({ isLiked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get likes for a post
exports.getPostLikes = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await likeService.getLikesForPost(
      req.params.postId,
      parseInt(limit),
      parseInt(offset)
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Share a post
exports.sharePost = async (req, res) => {
  try {
    const { platform = "other" } = req.body;
    const share = await followService.sharePost(
      req.user.id,
      req.params.postId,
      platform
    );
    res.status(201).json({ success: true, data: share });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get shares for a post
exports.getPostShares = async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await followService.getSharesForPost(
      req.params.postId,
      parseInt(limit),
      parseInt(offset)
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
