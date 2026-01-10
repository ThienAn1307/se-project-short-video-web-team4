const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/mysql");
const User = require("./User_mysql");

const Notification = sequelize.define(
  "Notification",
  {
    notification_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "user_id",
      },
    },
    actor_id: { 
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "user_id",
      },
    },
    type: {
      type: DataTypes.ENUM("like", "comment", "follow", "mention", "system"),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    related_id: { 
      type: DataTypes.STRING(50), 
      allowNull: true,
    },
    related_type: { 
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "notifications",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ["user_id", "is_read"],
      },
    ],
  }
);
Notification.belongsTo(User, { as: "actor", foreignKey: "actor_id" });
module.exports = Notification;
