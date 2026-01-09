"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "email_verified", {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      comment: "Indicates if the user email has been verified",
    });

    await queryInterface.addColumn("users", "otp_code", {
      type: Sequelize.STRING(6),
      allowNull: true,
      comment: "OTP code for email verification",
    });

    await queryInterface.addColumn("users", "otp_expires", {
      type: Sequelize.DATE,
      allowNull: true,
      comment: "OTP expiration timestamp",
    });

    // Auto-verify Google users since they already verified with Google
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET email_verified = true 
      WHERE type = 'google'
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "email_verified");
    await queryInterface.removeColumn("users", "otp_code");
    await queryInterface.removeColumn("users", "otp_expires");
  },
};
