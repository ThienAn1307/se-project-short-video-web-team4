const jwt = require("jsonwebtoken");
// 1. Cưỡng ép đọc file .env tại đây luôn cho chắc
require("dotenv").config();

const generateAccessToken = (payload) => {
  // 2. Lấy secret từ .env, nếu không có thì dùng chuỗi cứng 'fallback...'
  // const secret = process.env.ACCESS_TOKEN_SECRET || "chuoi_ki_tu_bi_mat_cho_access_token_123456";
  const secret = process.env.JWT_TOKEN_SECRET || "chuoi_ki_tu_bi_mat_cho_access_token_123456";

  // Debug nhẹ để xem nó lấy cái nào
  console.log("--> Đang tạo Access Token với secret:", secret === process.env.ACCESS_TOKEN_SECRET ? "Lấy từ .ENV (OK)" : "Lấy cứng (Dự phòng)");

  return jwt.sign(payload, secret, {
    expiresIn: "15m", // Thời hạn 15 phút
  });
};

const generateRefreshToken = (payload) => {
  // Tương tự cho Refresh Token
  // const secret = process.env.REFRESH_TOKEN_SECRET || "chuoi_ki_tu_bi_mat_cho_refresh_token_789012";
  const secret = process.env.JWT_REFRESH_TOKEN_SECRET || "chuoi_ki_tu_bi_mat_cho_refresh_token_789012";
  const expireTime = process.env.JWT_REFRESH_EXPIRE || "7d"; // Đã có "d" trong .env rồi

  return jwt.sign(payload, secret, {
    expiresIn: expireTime, // Không cần thêm "d" nữa
  });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};