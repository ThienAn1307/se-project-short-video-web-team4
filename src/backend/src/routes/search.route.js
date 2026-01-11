const express = require("express");
const router = express.Router();
const SearchController = require("../controllers/search.controller");
const authenticateToken = require("../middlewares/auth.middleware");

// optional auth, can watch explore page without login
const optionalAuth = (req, res, next) => {
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
        jwt.verify(token, process.env.JWT_TOKEN_SECRET, (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    next();
};

// GET /api/search 
// optional auth for history tracking
router.get("/", optionalAuth, SearchController.search);

// GET /api/search/users - Search users for @mention autocomplete
router.get("/users", authenticateToken, SearchController.searchUsers);

// GET /api/search/history - Get user's search history
router.get("/history", authenticateToken, SearchController.getHistory);

// DELETE /api/search/history - Delete specific search history item
router.delete("/history", authenticateToken, SearchController.deleteHistory);

// DELETE /api/search/history/clear - Clear all search history
router.delete("/history/clear", authenticateToken, SearchController.clearHistory);

module.exports = router;
