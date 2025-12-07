const express = require('express');
const cors = require('cors');
// process variables in .env 
require("dotenv").config();

console.log("--------------------------------------");
console.log("🔍 ĐANG KIỂM TRA MÃ BÍ MẬT TRONG .ENV:");
if (process.env.ACCESS_TOKEN_SECRET) {
    console.log("✅ KẾT QUẢ: Đã tìm thấy secret key!");
    // console.log("Key là:", process.env.ACCESS_TOKEN_SECRET); // Bỏ comment dòng này nếu muốn xem key
} else {
    console.log("❌ KẾT QUẢ: KHÔNG TÌM THẤY KEY!");
    console.log("👉 Nguyên nhân: File .env chưa được đọc, sai tên file, hoặc chưa lưu.");
}
console.log("--------------------------------------");

const jwt = require('jsonwebtoken');
// Import kết nối DB
const { connectMySQL, sequelize } = require("./config/mysql");
const connectMongoDB = require("./config/mongo");
const authRoute = require("./routes/auth.route");

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
// Để đọc JSON từ body request
app.use(express.json());

// Link: http://localhost:4000/api/auth/login
app.use("/api/auth", authRoute);

// Khởi động Server
const startServer = async () => {
  // 1. Kết nối MongoDB
  // await connectMongoDB();

  // 2. Kết nối MySQL & Đồng bộ Model
  await connectMySQL();
  // sequelize.sync({ force: false }) sẽ tự tạo bảng nếu chưa có
  // { force: true } sẽ xóa bảng cũ tạo lại (chỉ dùng lúc dev)
  await sequelize.sync({ force: false });
  console.log("✅ MySQL Database Synced.");
  // const User = require("./models/User"); // Import model để Sequelize biết

  // 3. Chạy Express App
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
