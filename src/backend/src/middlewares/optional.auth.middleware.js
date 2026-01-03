const jwt = require("jsonwebtoken");

module.exports = function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  console.log("🔍 optionalAuth - Auth header present:", !!authHeader);
  console.log("🔍 optionalAuth - Token extracted:", !!token);

  if (!token) {
    req.user = null;
    console.log("🔍 optionalAuth - No token, setting req.user = null");
    return next();
  }

  jwt.verify(token, process.env.JWT_TOKEN_SECRET, (err, user) => {
    if (!err) {
      req.user = user;
      console.log("🔍 optionalAuth - Token valid, user ID:", user.id);
    } else {
      req.user = null;
      console.log("🔍 optionalAuth - Token invalid/expired:", err.message);
    }
    // treat as a guest with invalid token or expired token
    next();
  });
};
