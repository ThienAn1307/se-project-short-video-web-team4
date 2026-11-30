const { Sequelize } = require("sequelize");
require("dotenv").config();

// Managed MySQL hosts (e.g. TiDB Cloud) require TLS. Enable with DB_SSL=true.
const sslOptions =
  process.env.DB_SSL === "true"
    ? { dialectOptions: { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } }
    : {};

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    dialect: process.env.DB_DIALECT || "mysql",
    logging: false,
    ...sslOptions,
  }
);

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL Connected successfully (Sequelize)");
  } catch (error) {
    console.error("❌ MySQL connection error:", error.message);
    console.error(error);
  }
};

module.exports = { sequelize, connectMySQL };
