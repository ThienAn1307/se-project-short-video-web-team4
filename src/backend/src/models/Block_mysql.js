const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/mysql");

const Block = sequelize.define(
  "Block",
  {
    block_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    blocker_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "user_id",
      },
    },
    blocked_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "user_id",
      },
    },
  },
  {
    tableName: "blocks",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["blocker_id", "blocked_id"],
      },
    ],
  }
);

module.exports = Block;
