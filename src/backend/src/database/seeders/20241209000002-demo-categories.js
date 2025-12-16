"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "categories",
      [
        {
          name: "Gaming",
          description: "Video game content, gameplay, reviews, and esports",
          icon_url: "🎮",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Music",
          description: "Original music, covers, music videos, and performances",
          icon_url: "🎵",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Dance",
          description: "Dance videos, choreography, tutorials, and challenges",
          icon_url: "💃",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Comedy",
          description: "Funny videos, sketches, pranks, and humor",
          icon_url: "😂",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Food & Cooking",
          description:
            "Recipes, cooking tips, food reviews, and culinary content",
          icon_url: "🍳",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Travel",
          description: "Travel vlogs, destinations, tips, and adventures",
          icon_url: "✈️",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Education",
          description: "Educational content, tutorials, and learning resources",
          icon_url: "📚",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Sports & Fitness",
          description: "Sports highlights, workouts, fitness tips, and health",
          icon_url: "⚽",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Beauty & Fashion",
          description: "Makeup tutorials, fashion tips, styling, and trends",
          icon_url: "💄",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Technology",
          description: "Tech reviews, tutorials, programming, and innovations",
          icon_url: "💻",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Art & Crafts",
          description: "Art tutorials, DIY projects, and creative content",
          icon_url: "🎨",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Pets & Animals",
          description: "Cute pets, animal videos, and wildlife content",
          icon_url: "🐶",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("categories", null, {});
  },
};
