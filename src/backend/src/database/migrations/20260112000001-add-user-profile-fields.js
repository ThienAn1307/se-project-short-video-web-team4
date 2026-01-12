"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("users", "full_name", {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: "display_name",
    });

    await queryInterface.addColumn("users", "phone_number", {
      type: Sequelize.STRING(20),
      allowNull: true,
      after: "avatar_url",
    });

    await queryInterface.addColumn("users", "birth_date", {
      type: Sequelize.DATEONLY,
      allowNull: true,
      after: "phone_number",
    });

    await queryInterface.addColumn("users", "gender", {
      type: Sequelize.ENUM("male", "female", "other"),
      defaultValue: "other",
      after: "birth_date",
    });

    await queryInterface.addColumn("users", "address", {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: "gender",
    });

    await queryInterface.addColumn("users", "city", {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: "address",
    });

    await queryInterface.addColumn("users", "nationality", {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: "city",
    });

    await queryInterface.addColumn("users", "website", {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: "nationality",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("users", "full_name");
    await queryInterface.removeColumn("users", "phone_number");
    await queryInterface.removeColumn("users", "birth_date");
    await queryInterface.removeColumn("users", "gender");
    await queryInterface.removeColumn("users", "address");
    await queryInterface.removeColumn("users", "city");
    await queryInterface.removeColumn("users", "nationality");
    await queryInterface.removeColumn("users", "website");
  },
};
