const jwt = require("jsonwebtoken");
// 1. Cưỡng ép đọc file .env tại đây luôn cho chắc
require("dotenv").config();

const generateAccessToken = (payload) => {
  // Lấy secret từ .env
  const secret =
    process.env.ACCESS_TOKEN_SECRET || process.env.JWT_TOKEN_SECRET;

  // Debug nhẹ để xem nó lấy cái nào
  console.log(
    "--> Đang tạo Access Token với secret:",
    secret === process.env.ACCESS_TOKEN_SECRET
      ? "Lấy từ ACCESS_TOKEN_SECRET (OK)"
      : "Lấy từ JWT_TOKEN_SECRET (Fallback)"
  );

  // TODO: Implement refresh token mechanism
  // Hiện tại tăng lên 7d để tránh token hết hạn quá nhanh
  // Trong production nên giữ 15m và implement refresh token logic
  return jwt.sign(payload, secret, {
    expiresIn: "7d", // Tăng từ 15m lên 7d để fix vấn đề like state bị reset khi reload
  });
};

const generateRefreshToken = (payload) => {
  // Tương tự cho Refresh Token
  const secret =
    process.env.REFRESH_TOKEN_SECRET || process.env.JWT_REFRESH_TOKEN_SECRET;
  const expireTime = process.env.JWT_REFRESH_EXPIRE || "7d";

  return jwt.sign(payload, secret, {
    expiresIn: expireTime,
  });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};
