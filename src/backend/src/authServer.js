require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.route");

const app = express();

app.use(cors());
app.use(express.json());

// mount route
app.use("/auth", authRoutes);

const PORT = process.env.AUTH_PORT || 5001;

const startServer = async () => {
  // 1. Kết nối MongoDB
  // await connectMongoDB();

  // 2. Kết nối MySQL & Đồng bộ Model
  // await connectMySQL();
  // sequelize.sync({ force: false }) sẽ tự tạo bảng nếu chưa có
  // { force: true } sẽ xóa bảng cũ tạo lại (chỉ dùng lúc dev)
  // await sequelize.sync({ force: false });
  // console.log("✅ MySQL Database Synced.");
  // const User = require("./models/User"); // Import model để Sequelize biết

  // 3. Chạy Express App
  app.listen(PORT, () => {
    console.log(`🚀 Auth server running on http://localhost:${PORT}`);
  });
};

startServer();


