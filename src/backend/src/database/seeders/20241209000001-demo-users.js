"use strict";
const bcrypt = require("bcrypt");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash("test123@", 12);

    await queryInterface.bulkInsert(
      "users",
      [
        {
          username: "test",
          email: "test@example.com",
          password_hash: passwordHash,
          type: "local",
          display_name: "Test User",
          bio: "Test account",
          avatar_url: "https://i.pravatar.cc/150?img=60",
          is_verified: false,
          is_active: true,
          follower_count: 0,
          following_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", null, {});
  },
};
