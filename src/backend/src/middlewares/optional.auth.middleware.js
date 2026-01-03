const jwt = require("jsonwebtoken");

module.exports = function optionalAuthMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return next();
    }

    jwt.verify(token, process.env.JWT_TOKEN_SECRET, (err, user) => {
        if (!err) {
            req.user = user;
        }
        // treat as a guest with invalid token or expired token
        next();
    });
};
