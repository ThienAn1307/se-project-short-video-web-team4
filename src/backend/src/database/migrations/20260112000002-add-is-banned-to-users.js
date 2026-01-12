"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("users", "is_banned", {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      after: "is_active",
    });

    await queryInterface.addColumn("users", "banned_at", {
      type: Sequelize.DATE,
      allowNull: true,
      after: "is_banned",
    });

    await queryInterface.addColumn("users", "banned_by", {
      type: Sequelize.INTEGER,
      allowNull: true,
      after: "banned_at",
    });

    await queryInterface.addColumn("users", "ban_reason", {
      type: Sequelize.TEXT,
      allowNull: true,
      after: "banned_by",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("users", "is_banned");
    await queryInterface.removeColumn("users", "banned_at");
    await queryInterface.removeColumn("users", "banned_by");
    await queryInterface.removeColumn("users", "ban_reason");
  },
};
