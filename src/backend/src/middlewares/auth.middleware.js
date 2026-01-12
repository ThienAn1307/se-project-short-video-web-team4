const jwt = require("jsonwebtoken");
const User = require("../models/User_mysql");

// Required auth - must have valid token
async function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Missing or invalid Authorization header",
    });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({
      message: "Authorization header format must be: Bearer <token>",
    });
  }

  const token = parts[1];

  if (!token)
    return res.status(401).json({
      message: "Missing token",
    });

  try {
    const payload = jwt.verify(token, process.env.JWT_TOKEN_SECRET);

    // Check if user is banned
    const user = await User.findByPk(payload.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.is_banned) {
      return res.status(403).json({
        message: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin.",
        banned: true,
      });
    }

    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}

// Export as default and named export
module.exports = authenticateToken;
module.exports.authenticateToken = authenticateToken;

// Optional auth - continue even without token
module.exports.optionalAuth = async function optionalAuthMiddleware(
  req,
  res,
  next
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    req.user = null; // No user, but continue
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_TOKEN_SECRET);

    // Check if user is banned
    const User = require("../models/User_mysql");
    const user = await User.findByPk(payload.id);

    if (user && user.is_banned) {
      req.user = null; // Treat as not logged in
    } else {
      req.user = payload; // Valid token and not banned
    }
    next();
  } catch (err) {
    req.user = null; // Invalid token, but continue
    next();
  }
};
