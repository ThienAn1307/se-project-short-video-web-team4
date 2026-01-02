"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Get the test user ID
    const [users] = await queryInterface.sequelize.query(
      `SELECT user_id FROM users WHERE username = 'test'`
    );
    
    if (users.length > 0) {
      const testUserId = users[0].user_id;
      
      // Make test user an admin
      await queryInterface.bulkInsert(
        "admins",
        [
          {
            user_id: testUserId,
            role: "super_admin",
            permissions: JSON.stringify({
              can_manage_users: true,
              can_manage_content: true,
              can_manage_reports: true,
              can_manage_categories: true,
            }),
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
        {}
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("admins", null, {});
  },
};
