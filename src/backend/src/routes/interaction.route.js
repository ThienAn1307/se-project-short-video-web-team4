const router = require("express").Router();
const interactionCtrl = require("../controllers/interaction.controller");
const auth = require("../middlewares/auth.middleware"); 

// like
router.post("/posts/:postId/like", auth, interactionCtrl.likePost);
router.delete("/posts/:postId/like", auth, interactionCtrl.unlikePost);

// comment
router.post("/posts/:postId/comments", auth, interactionCtrl.addComment);
router.get("/posts/:postId/comments", auth, interactionCtrl.getComments);

// follow
router.post("/users/:userId/follow", auth, interactionCtrl.followUser);
router.delete("/users/:userId/follow", auth, interactionCtrl.unfollowUser);

module.exports = router;
