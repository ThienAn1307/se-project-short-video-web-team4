const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/mysql");

const User = sequelize.define(
  "User",
  {
    user_id: {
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
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM("local", "google"),
      defaultValue: "local",
    },
    display_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    avatar_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone_number: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    birth_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM("male", "female", "other"),
      defaultValue: "other",
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    nationality: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    otp_code: {
      type: DataTypes.STRING(6),
      allowNull: true,
    },
    otp_expires: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_banned: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    banned_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    banned_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    ban_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    follower_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    following_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    // Privacy Settings
    is_private: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Notification Settings
    notif_likes: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notif_comments: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notif_new_followers: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notif_mentions_tags: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // Blocked Users (JSON array of user IDs)
    blocked_users: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  },
  {
    tableName: "users",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["username"],
        name: "users_username_unique_idx", // Tên cố định, không bao giờ bị trùng lặp nữa
      },
      {
        unique: true,
        fields: ["email"],
        name: "users_email_unique_idx", // Tên cố định cho email
      },
    ],
  }
);

module.exports = User;
