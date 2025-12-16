"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Assuming user IDs: 1=admin, 2=john_doe, 3=jane_smith, 4=mike_wilson, 5=sarah_lee
    await queryInterface.bulkInsert(
      "follows",
      [
        // john_doe follows others
        {
          follower_id: 2,
          following_id: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          follower_id: 2,
          following_id: 4,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          follower_id: 2,
          following_id: 5,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // jane_smith follows others
        {
          follower_id: 3,
          following_id: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          follower_id: 3,
          following_id: 5,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // mike_wilson follows others
        {
          follower_id: 4,
          following_id: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          follower_id: 4,
          following_id: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // sarah_lee follows others
        {
          follower_id: 5,
          following_id: 3,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("follows", null, {});
  },
};
