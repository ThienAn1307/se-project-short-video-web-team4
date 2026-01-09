"use strict";
const bcrypt = require("bcrypt");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Tạo admin account độc lập (không phụ thuộc vào users table)
    const passwordHash = await bcrypt.hash("Admin@123", 10);

    await queryInterface.bulkInsert(
      "admins",
      [
        {
          username: "admin",
          email: "admin@toptop.com",
          password_hash: passwordHash,
          is_active: true,
          last_login: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );

    console.log("✅ Admin account created:");
    console.log("   Username: admin");
    console.log("   Password: Admin@123");
    console.log("   Email: admin@toptop.com");
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("admins", { username: "admin" }, {});
  },
};
