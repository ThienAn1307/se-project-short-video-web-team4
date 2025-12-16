"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("follows", {
      follow_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      follower_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "user_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      following_id: {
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

    // Unique constraint: user can't follow same person twice
    await queryInterface.addConstraint("follows", {
      fields: ["follower_id", "following_id"],
      type: "unique",
      name: "unique_follow",
    });

    // Indexes for performance
    await queryInterface.addIndex("follows", ["follower_id"]);
    await queryInterface.addIndex("follows", ["following_id"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("follows");
  },
};
