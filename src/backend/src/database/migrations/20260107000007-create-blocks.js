"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("blocks", {
      block_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      blocker_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "user_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      blocked_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "user_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Unique constraint: user can't block same person twice
    await queryInterface.addConstraint("blocks", {
      fields: ["blocker_id", "blocked_id"],
      type: "unique",
      name: "unique_block",
    });

    // Indexes for performance
    await queryInterface.addIndex("blocks", ["blocker_id"]);
    await queryInterface.addIndex("blocks", ["blocked_id"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("blocks");
  },
};
