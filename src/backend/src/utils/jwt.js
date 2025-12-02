const jwt = require("jsonwebtoken");

exports.generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_TOKEN_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

exports.generateRefreshToken = (payload) => {
    return jwt.sign(user, process.env.JWT_REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRE,
    });
};
