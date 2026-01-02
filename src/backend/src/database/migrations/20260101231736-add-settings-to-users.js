'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('users');
    
    // Add is_private column if it doesn't exist
    if (!tableInfo.is_private) {
      await queryInterface.addColumn('users', 'is_private', {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
        after: 'following_count'
      });
    }

    // Add notification_settings column if it doesn't exist
    if (!tableInfo.notification_settings) {
      await queryInterface.addColumn('users', 'notification_settings', {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
        after: 'is_private'
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('users');
    
    // Remove columns in reverse order if they exist
    if (tableInfo.notification_settings) {
      await queryInterface.removeColumn('users', 'notification_settings');
    }
    if (tableInfo.is_private) {
      await queryInterface.removeColumn('users', 'is_private');
    }
  }
};
