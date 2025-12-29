const mongoose = require("mongoose");
require("dotenv").config();

const Video = require("../models/Video_mongo");
const Comment = require("../models/Comment_mongo");
const Like = require("../models/Like_mongo");
const Hashtag = require("../models/Hashtag_mongo");

async function seedMongoDB() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected for seeding");

    // Clear existing data
    await Video.deleteMany({});
    await Comment.deleteMany({});
    await Like.deleteMany({});
    await Hashtag.deleteMany({});
    console.log("🗑️  Cleared existing MongoDB data");

    // Seed Videos
    const videos = await Video.insertMany([
      {
        user_id: 2, // john_doe
        category_id: 1, // Gaming
        title: "Epic Gaming Moment! Must Watch 🎮",
        description: "Check out this insane play in the latest game!",
        video_url: "https://example.com/videos/gaming-epic.mp4",
        thumbnail_url: "https://picsum.photos/400/600?random=1",
        duration: 45,
        views_count: 15420,
        likes_count: 1230,
        comments_count: 89,
        shares_count: 234,
        hashtags: ["gaming", "epic", "viral", "pro"],
        is_public: true,
      },
      {
        user_id: 3, // jane_smith
        category_id: 3, // Dance
        title: "New Dance Challenge! Join me 💃",
        description: "Learning this new trending dance. Can you do it?",
        video_url: "https://example.com/videos/dance-challenge.mp4",
        thumbnail_url: "https://picsum.photos/400/600?random=2",
        duration: 30,
        views_count: 28750,
        likes_count: 3450,
        comments_count: 156,
        shares_count: 678,
        hashtags: ["dance", "challenge", "trending", "viral"],
        is_public: true,
      },
      {
        user_id: 4, // mike_wilson
        category_id: 5, // Food & Cooking
        title: "60-Second Pasta Recipe 🍝",
        description: "Quick and easy pasta recipe anyone can make!",
        video_url: "https://example.com/videos/pasta-recipe.mp4",
        thumbnail_url: "https://picsum.photos/400/600?random=3",
        duration: 60,
        views_count: 12340,
        likes_count: 890,
        comments_count: 67,
        shares_count: 145,
        hashtags: ["cooking", "recipe", "food", "easy"],
        is_public: true,
      },
      {
        user_id: 5, // sarah_lee
        category_id: 6, // Travel
        title: "Hidden Gem in Paris! 🗼",
        description: "Found this amazing spot that tourists don't know about",
        video_url: "https://example.com/videos/paris-travel.mp4",
        thumbnail_url: "https://picsum.photos/400/600?random=4",
        duration: 75,
        views_count: 34560,
        likes_count: 2780,
        comments_count: 234,
        shares_count: 456,
        hashtags: ["travel", "paris", "france", "explore"],
        is_public: true,
      },
      {
        user_id: 2, // john_doe
        category_id: 10, // Technology
        title: "Coding Tip of the Day 💻",
        description: "Learn this JavaScript trick to speed up your code!",
        video_url: "https://example.com/videos/coding-tip.mp4",
        thumbnail_url: "https://picsum.photos/400/600?random=5",
        duration: 50,
        views_count: 8900,
        likes_count: 567,
        comments_count: 45,
        shares_count: 89,
        hashtags: ["coding", "javascript", "programming", "tech"],
        is_public: true,
      },
    ]);
    console.log(`✅ Seeded ${videos.length} videos`);

    // Seed Comments
    const comments = await Comment.insertMany([
      {
        video_id: videos[0]._id,
        user_id: 3,
        content: "This is absolutely amazing! 🔥",
        likes_count: 45,
      },
      {
        video_id: videos[0]._id,
        user_id: 4,
        content: "How did you do that? Teach me!",
        likes_count: 23,
      },
      {
        video_id: videos[1]._id,
        user_id: 2,
        content: "Trying this right now! 💃",
        likes_count: 67,
      },
      {
        video_id: videos[1]._id,
        user_id: 5,
        content: "You nailed it! So smooth",
        likes_count: 89,
      },
      {
        video_id: videos[2]._id,
        user_id: 3,
        content: "Making this for dinner tonight!",
        likes_count: 34,
      },
      {
        video_id: videos[3]._id,
        user_id: 2,
        content: "Adding this to my bucket list!",
        likes_count: 56,
      },
    ]);
    console.log(`✅ Seeded ${comments.length} comments`);

    // Seed Likes
    const likes = await Like.insertMany([
      { user_id: 3, target_id: videos[0]._id.toString(), target_type: "video" },
      { user_id: 4, target_id: videos[0]._id.toString(), target_type: "video" },
      { user_id: 5, target_id: videos[0]._id.toString(), target_type: "video" },
      { user_id: 2, target_id: videos[1]._id.toString(), target_type: "video" },
      { user_id: 4, target_id: videos[1]._id.toString(), target_type: "video" },
      { user_id: 2, target_id: videos[2]._id.toString(), target_type: "video" },
      { user_id: 3, target_id: videos[2]._id.toString(), target_type: "video" },
      { user_id: 2, target_id: videos[3]._id.toString(), target_type: "video" },
      { user_id: 3, target_id: videos[3]._id.toString(), target_type: "video" },
      { user_id: 3, target_id: videos[4]._id.toString(), target_type: "video" },
    ]);
    console.log(`✅ Seeded ${likes.length} likes`);

    // Seed Hashtags
    const hashtags = await Hashtag.insertMany([
      {
        name: "viral",
        video_count: 250,
        views_count: 1250000,
      },
      {
        name: "trending",
        video_count: 180,
        views_count: 890000,
      },
      {
        name: "fyp",
        video_count: 450,
        views_count: 2340000,
      },
      {
        name: "dance",
        video_count: 320,
        views_count: 1560000,
      },
      {
        name: "gaming",
        video_count: 280,
        views_count: 1120000,
      },
      {
        name: "cooking",
        video_count: 150,
        views_count: 670000,
      },
      {
        name: "travel",
        video_count: 210,
        views_count: 980000,
      },
      {
        name: "tech",
        video_count: 190,
        views_count: 750000,
      },
    ]);
    console.log(`✅ Seeded ${hashtags.length} hashtags`);

    console.log("🎉 MongoDB seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ MongoDB seeding error:", error);
    process.exit(1);
  }
}

// Run seeder
if (require.main === module) {
  seedMongoDB();
}

module.exports = seedMongoDB;
