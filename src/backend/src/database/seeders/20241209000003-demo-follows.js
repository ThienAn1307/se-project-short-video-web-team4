"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Query actual user IDs from database
    const users = await queryInterface.sequelize.query(
      `SELECT user_id, username FROM users ORDER BY user_id`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Create a map of username to user_id
    const userMap = {};
    users.forEach((user) => {
      userMap[user.username] = user.user_id;
    });

    // Only insert follows if we have the required users
    if (
      userMap.john_doe &&
      userMap.jane_smith &&
      userMap.mike_wilson &&
      userMap.sarah_lee
    ) {
      await queryInterface.bulkInsert(
        "follows",
        [
          // john_doe follows others
          {
            follower_id: userMap.john_doe,
            following_id: userMap.jane_smith,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            follower_id: userMap.john_doe,
            following_id: userMap.mike_wilson,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            follower_id: userMap.john_doe,
            following_id: userMap.sarah_lee,
            created_at: new Date(),
            updated_at: new Date(),
          },
          // jane_smith follows others
          {
            follower_id: userMap.jane_smith,
            following_id: userMap.john_doe,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            follower_id: userMap.jane_smith,
            following_id: userMap.sarah_lee,
            created_at: new Date(),
            updated_at: new Date(),
          },
          // mike_wilson follows others
          {
            follower_id: userMap.mike_wilson,
            following_id: userMap.john_doe,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            follower_id: userMap.mike_wilson,
            following_id: userMap.jane_smith,
            created_at: new Date(),
            updated_at: new Date(),
          },
          // sarah_lee follows others
          {
            follower_id: userMap.sarah_lee,
            following_id: userMap.jane_smith,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
        {}
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("follows", null, {});
  },
};
