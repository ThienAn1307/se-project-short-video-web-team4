const express = require('express');
const cors = require('cors');
// ????
require("dotenv").config();

const jwt = requrie('jsonwebtoken');
// Import kết nối DB
const { connectMySQL, sequelize } = require("./config/mysql");
const connectMongoDB = require("./config/mongo");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
// Để đọc JSON từ body request
app.use(express.json()); 


app.post("/login", (req, res) => {
  // Authentication User
  
  const username = req.body.username;
  const user = {name: username, }
  jwt.sign()
});

// Khởi động Server
const startServer = async () => {
  // 1. Kết nối MongoDB
  await connectMongoDB();

  // 2. Kết nối MySQL & Đồng bộ Model
  await connectMySQL();
  // sequelize.sync({ force: false }) sẽ tự tạo bảng nếu chưa có
  // { force: true } sẽ xóa bảng cũ tạo lại (chỉ dùng lúc dev)
  await sequelize.sync({ force: false });
  console.log("✅ MySQL Database Synced.");
  const User = require("./models/User"); // Import model để Sequelize biết

  // 3. Chạy Express App
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
