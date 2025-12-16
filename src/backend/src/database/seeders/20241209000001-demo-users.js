"use strict";
const bcrypt = require("bcrypt");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash("Admin123", 12);

    await queryInterface.bulkInsert(
      "users",
      [
        {
          username: "admin",
          email: "admin@toptop.com",
          password_hash: passwordHash,
          type: "local",
          display_name: "Admin User",
          bio: "System Administrator",
          is_verified: true,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          username: "john_doe",
          email: "john@example.com",
          password_hash: await bcrypt.hash("John123", 12),
          type: "local",
          display_name: "John Doe",
          bio: "Content creator passionate about tech and gaming",
          avatar_url: "https://i.pravatar.cc/150?img=12",
          is_verified: true,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          username: "jane_smith",
          email: "jane@example.com",
          password_hash: await bcrypt.hash("Jane123", 12),
          type: "local",
          display_name: "Jane Smith",
          bio: "Dancer | Choreographer | Living my dream 💃",
          avatar_url: "https://i.pravatar.cc/150?img=23",
          is_verified: true,
          is_active: true,
          follower_count: 1500,
          following_count: 300,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          username: "mike_wilson",
          email: "mike@example.com",
          password_hash: await bcrypt.hash("Mike123", 12),
          type: "local",
          display_name: "Mike Wilson",
          bio: "Chef & Food lover 🍳 Sharing recipes daily",
          avatar_url: "https://i.pravatar.cc/150?img=33",
          is_verified: false,
          is_active: true,
          follower_count: 850,
          following_count: 420,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          username: "sarah_lee",
          email: "sarah@example.com",
          password_hash: await bcrypt.hash("Sarah123", 12),
          type: "local",
          display_name: "Sarah Lee",
          bio: "Travel blogger ✈️ Exploring the world one video at a time",
          avatar_url: "https://i.pravatar.cc/150?img=45",
          is_verified: true,
          is_active: true,
          follower_count: 2300,
          following_count: 180,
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
