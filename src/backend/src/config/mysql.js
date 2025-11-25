const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    logging: false, // Tắt log SQL để console gọn hơn
  }
);

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL Connected successfully (Sequelize).");
  } catch (error) {
    console.error("❌ MySQL connection error:", error);
  }
};

module.exports = { sequelize, connectMySQL };
