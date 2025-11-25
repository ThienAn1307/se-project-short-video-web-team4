const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/mysql");

const Report = sequelize.define(
  "Report",
  {
    report_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    reporter_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "user_id",
      },
    },
    reported_type: {
      type: DataTypes.ENUM("video", "comment", "user"),
      allowNull: false,
    },
    reported_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: "ID của video/comment/user bị báo cáo",
    },
    reason: {
      type: DataTypes.ENUM(
        "spam",
        "harassment",
        "hate_speech",
        "violence",
        "nudity",
        "copyright",
        "other"
      ),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("pending", "reviewing", "resolved", "rejected"),
      defaultValue: "pending",
    },
    reviewed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "admins",
        key: "admin_id",
      },
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "reports",
    timestamps: true,
    underscored: true,
  }
);

module.exports = Report;
