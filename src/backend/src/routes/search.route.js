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

// GET /api/search 
// optional auth for history tracking
router.get("/", optionalAuth, SearchController.search);

module.exports = router;
