const router = require("express").Router();
const interactionCtrl = require("../controllers/interaction.controller");
const auth = require("../middlewares/auth.middleware");
const optionalAuth = require("../middlewares/optional.auth.middleware");

// like
router.post("/posts/:postId/like", auth, interactionCtrl.likePost);
router.delete("/posts/:postId/like", auth, interactionCtrl.unlikePost);
router.get("/posts/:postId/like/check", auth, interactionCtrl.checkLikeStatus);
router.get("/posts/:postId/likes", interactionCtrl.getPostLikes);

// comment
router.post("/posts/:postId/comments", auth, interactionCtrl.addComment);
router.get("/posts/:postId/comments", optionalAuth, interactionCtrl.getComments);
router.delete("/comments/:commentId", auth, interactionCtrl.deleteComment);

// like comment
router.post("/comments/:commentId/like", auth, interactionCtrl.likeComment);
router.delete("/comments/:commentId/like", auth, interactionCtrl.unlikeComment);

// share
router.post("/posts/:postId/share", auth, interactionCtrl.sharePost);
router.get("/posts/:postId/shares", interactionCtrl.getPostShares);

// follow
router.post("/users/:userId/follow", auth, interactionCtrl.followUser);
router.delete("/users/:userId/follow", auth, interactionCtrl.unfollowUser);
router.get(
  "/users/:userId/following/check",
  auth,
  interactionCtrl.checkFollowing
);
router.get("/users/:userId/followers", interactionCtrl.getFollowers);
router.get("/users/:userId/following", interactionCtrl.getFollowing);

module.exports = router;
