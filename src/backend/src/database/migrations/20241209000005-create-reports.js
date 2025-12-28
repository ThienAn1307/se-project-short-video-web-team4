"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("reports", {
      report_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      reporter_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "user_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      reported_type: {
        type: Sequelize.ENUM("video", "comment", "user"),
        allowNull: false,
      },
      reported_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      reason: {
        type: Sequelize.ENUM(
          "spam",
          "inappropriate",
          "harassment",
          "violence",
          "copyright",
          "other"
        ),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM("pending", "reviewing", "resolved", "dismissed"),
        defaultValue: "pending",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex("reports", ["reporter_id"]);
    await queryInterface.addIndex("reports", ["status"]);
    await queryInterface.addIndex("reports", ["reported_type", "reported_id"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("reports");
  },
};
