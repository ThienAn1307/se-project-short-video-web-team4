const jwt = require("jsonwebtoken");

module.exports = function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ 
      message: "Missing or invalid Authorization header" 
    });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ 
      message: "Authorization header format must be: Bearer <token>" 
    });
  }

  const token = parts[1];

  if (!token) return res.status(401).json({ 
    message: "Missing token" 
  });

  try {
    const payload = jwt.verify(token, process.env.JWT_TOKEN_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
