  const { DataTypes } = require("sequelize");
  const { sequelize } = require("../config/mysql");

  const Category = sequelize.define(
    "Category",
    {
      category_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      icon_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "categories",
      timestamps: true,
      underscored: true,
      indexes: [
      {
        unique: true,
        fields: ["name"],
        name: "categories_name_unique_idx", // Tên cố định để tránh trùng lặp
      },
    ],
    }
  );

  module.exports = Category;
