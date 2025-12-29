const jwt = require("jsonwebtoken");

// Required auth - must have valid token
module.exports = function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_TOKEN_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);

    req.user = user;
    next();
  });
};

// Optional auth - continue even without token
module.exports.optionalAuth = function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    req.user = null; // No user, but continue
    return next();
  }

  jwt.verify(token, process.env.JWT_TOKEN_SECRET, (err, user) => {
    if (err) {
      req.user = null; // Invalid token, but continue
    } else {
      req.user = user; // Valid token
    }
    next();
  });
};
