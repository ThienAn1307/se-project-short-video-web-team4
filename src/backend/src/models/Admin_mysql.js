const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/mysql");

const Admin = sequelize.define(
  "Admin",
  {
    admin_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "admins",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["username"],
        name: "admins_username_unique_idx", // Tên cố định để tránh trùng lặp
      },
      {
        unique: true,
        fields: ["email"],
        name: "admins_email_unique_idx", // Tên cố định để tránh trùng lặp
      },
    ],
  }
);

module.exports = Admin;
