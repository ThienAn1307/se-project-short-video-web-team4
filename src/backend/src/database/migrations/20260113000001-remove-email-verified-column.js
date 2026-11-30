"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove email_verified column as we're now using is_verified for all verification.
    // Migration 20260109000002 was later edited to no longer add this column, so a
    // fresh database never has it: only drop it when it actually exists.
    const columns = await queryInterface.describeTable("users");
    if (columns.email_verified) {
      await queryInterface.removeColumn("users", "email_verified");
    }
  },

  async down(queryInterface, Sequelize) {
    // Add back email_verified column if rollback is needed
    await queryInterface.addColumn("users", "email_verified", {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      after: "is_verified",
    });
  },
};
