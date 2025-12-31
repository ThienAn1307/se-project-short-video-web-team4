const express = require("express");
const router = express.Router();
const SearchController = require("../controllers/search.controller");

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

// GET /api/discover/trending (public)
router.get("/trending", SearchController.getTrending);

// GET /api/discover/for-you (requires auth)
router.get("/for-you", optionalAuth, SearchController.getForYou);

module.exports = router;
