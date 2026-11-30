"use strict";

/**
 * These columns exist in the Sequelize models (User_mysql, Report_mysql) but no
 * migration ever created them: local databases only had them because the server
 * ran sequelize.sync({ alter: true }) on start. Add them so a fresh database built
 * from migrations matches the models.
 *
 * Every step checks the table first, so it is safe on databases that already got
 * these columns from sync().
 */

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const addIfMissing = async (table, column, definition) => {
      const columns = await queryInterface.describeTable(table);
      if (columns[column]) return false;
      await queryInterface.addColumn(table, column, definition);
      return true;
    };

    // users: notification preferences and block list
    for (const column of [
      "notif_likes",
      "notif_comments",
      "notif_new_followers",
      "notif_mentions_tags",
    ]) {
      await addIfMissing("users", column, {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true,
      });
    }
    // JSON columns cannot have a DB default in MySQL/TiDB; the model supplies [].
    await addIfMissing("users", "blocked_users", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    // reports: moderation info
    await addIfMissing("reports", "reviewed_at", {
      type: Sequelize.DATE,
      allowNull: true,
    });
    // Add the column and its foreign key in separate statements: TiDB rejects
    // "ADD column, ADD CONSTRAINT ... (column)" in a single ALTER TABLE.
    const addedReviewedBy = await addIfMissing("reports", "reviewed_by", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    if (addedReviewedBy) {
      await queryInterface.addConstraint("reports", {
        fields: ["reviewed_by"],
        type: "foreign key",
        name: "reports_reviewed_by_fk",
        references: { table: "admins", field: "admin_id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable("reports");
    if (columns.reviewed_by) {
      await queryInterface
        .removeConstraint("reports", "reports_reviewed_by_fk")
        .catch(() => {}); // constraint may have been created by sync() under another name
      await queryInterface.removeColumn("reports", "reviewed_by");
    }
    if (columns.reviewed_at) await queryInterface.removeColumn("reports", "reviewed_at");

    const userColumns = await queryInterface.describeTable("users");
    for (const column of [
      "notif_likes",
      "notif_comments",
      "notif_new_followers",
      "notif_mentions_tags",
      "blocked_users",
    ]) {
      if (userColumns[column]) await queryInterface.removeColumn("users", column);
    }
  },
};
