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
        video_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/elephants.mp4",
        thumbnail_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/elephants.jpg",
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
        video_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/sea-turtle.mp4",
        thumbnail_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/sea-turtle.jpg",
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
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg",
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
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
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
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg",
        duration: 50,
        views_count: 8900,
        likes_count: 567,
        comments_count: 45,
        shares_count: 89,
        hashtags: ["coding", "javascript", "programming", "tech"],
        is_public: true,
      },
      // Thêm 15 videos nữa để test infinite scroll
      {
        user_id: 3,
        category_id: 2,
        title: "Morning Workout Routine 💪",
        description: "Start your day with these simple exercises",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg",
        duration: 42,
        views_count: 9800,
        likes_count: 720,
        comments_count: 34,
        shares_count: 98,
        hashtags: ["fitness", "workout", "health", "morning"],
        is_public: true,
      },
      {
        user_id: 4,
        category_id: 4,
        title: "DIY Home Decor Ideas 🏠",
        description: "Transform your space with these budget-friendly ideas",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg",
        duration: 55,
        views_count: 14200,
        likes_count: 1100,
        comments_count: 89,
        shares_count: 156,
        hashtags: ["diy", "homedecor", "creative", "budget"],
        is_public: true,
      },
      {
        user_id: 5,
        category_id: 8,
        title: "Cute Puppy Compilation 🐶",
        description: "Watch these adorable puppies playing around!",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg",
        duration: 38,
        views_count: 45600,
        likes_count: 5600,
        comments_count: 234,
        shares_count: 890,
        hashtags: ["pets", "cute", "puppy", "animals"],
        is_public: true,
      },
      {
        user_id: 2,
        category_id: 7,
        title: "Fashion Trends 2025 👗",
        description: "What's trending in fashion this season",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerMeltdowns.jpg",
        duration: 48,
        views_count: 23400,
        likes_count: 1890,
        comments_count: 123,
        shares_count: 234,
        hashtags: ["fashion", "style", "trends", "outfit"],
        is_public: true,
      },
      {
        user_id: 3,
        category_id: 9,
        title: "Life Hack: Quick Cleaning 🧹",
        description: "Save time with these amazing cleaning hacks",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg",
        duration: 52,
        views_count: 18900,
        likes_count: 1450,
        comments_count: 78,
        shares_count: 189,
        hashtags: ["lifehack", "cleaning", "tips", "home"],
        is_public: true,
      },
      {
        user_id: 4,
        category_id: 1,
        title: "Pro Gaming Tips 🎯",
        description: "Level up your gaming skills with these tricks",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg",
        duration: 44,
        views_count: 21300,
        likes_count: 1670,
        comments_count: 145,
        shares_count: 267,
        hashtags: ["gaming", "tips", "pro", "tutorial"],
        is_public: true,
      },
      {
        user_id: 5,
        category_id: 5,
        title: "Healthy Smoothie Bowl 🥗",
        description: "Perfect breakfast idea packed with nutrients",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg",
        duration: 37,
        views_count: 16700,
        likes_count: 1230,
        comments_count: 67,
        shares_count: 145,
        hashtags: ["healthy", "breakfast", "smoothie", "food"],
        is_public: true,
      },
      {
        user_id: 2,
        category_id: 6,
        title: "Tokyo Street Food Tour 🍜",
        description: "Must-try foods in Tokyo's famous streets",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg",
        duration: 61,
        views_count: 38900,
        likes_count: 3120,
        comments_count: 198,
        shares_count: 456,
        hashtags: ["tokyo", "streetfood", "japan", "travel"],
        is_public: true,
      },
      {
        user_id: 3,
        category_id: 3,
        title: "Hip Hop Dance Tutorial 🎵",
        description: "Learn this cool hip hop move step by step",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/WeAreGoingOnBullrun.jpg",
        duration: 41,
        views_count: 27600,
        likes_count: 2340,
        comments_count: 134,
        shares_count: 345,
        hashtags: ["hiphop", "dance", "tutorial", "music"],
        is_public: true,
      },
      {
        user_id: 4,
        category_id: 10,
        title: "AI Tools You Need in 2025 🤖",
        description: "The best AI productivity tools for everyone",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/WhatCarCanYouGetForAGrand.jpg",
        duration: 53,
        views_count: 19800,
        likes_count: 1560,
        comments_count: 98,
        shares_count: 234,
        hashtags: ["ai", "technology", "productivity", "tools"],
        is_public: true,
      },
      {
        user_id: 5,
        category_id: 2,
        title: "Yoga for Beginners 🧘",
        description: "Simple yoga poses anyone can do at home",
        video_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/elephants.mp4",
        thumbnail_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/elephants.jpg",
        duration: 46,
        views_count: 22400,
        likes_count: 1890,
        comments_count: 112,
        shares_count: 178,
        hashtags: ["yoga", "fitness", "beginner", "wellness"],
        is_public: true,
      },
      {
        user_id: 2,
        category_id: 5,
        title: "5-Minute Dessert Recipes 🍰",
        description: "Quick and delicious desserts you can make now",
        video_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/sea-turtle.mp4",
        thumbnail_url: "https://res.cloudinary.com/demo/video/upload/v1689854107/samples/sea-turtle.jpg",
        duration: 35,
        views_count: 31200,
        likes_count: 2670,
        comments_count: 156,
        shares_count: 389,
        hashtags: ["dessert", "recipe", "quick", "sweet"],
        is_public: true,
      },
      {
        user_id: 3,
        category_id: 7,
        title: "Makeup Tutorial: Natural Look 💄",
        description: "Achieve the perfect natural makeup look",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
        duration: 49,
        views_count: 26700,
        likes_count: 2230,
        comments_count: 145,
        shares_count: 312,
        hashtags: ["makeup", "beauty", "tutorial", "natural"],
        is_public: true,
      },
      {
        user_id: 4,
        category_id: 8,
        title: "Cat Fails Compilation 😹",
        description: "Funniest cat moments that will make you laugh",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg",
        duration: 43,
        views_count: 52300,
        likes_count: 6780,
        comments_count: 289,
        shares_count: 1234,
        hashtags: ["cats", "funny", "pets", "fails"],
        is_public: true,
      },
      {
        user_id: 5,
        category_id: 6,
        title: "Backpacking Europe Guide 🎒",
        description: "Everything you need to know about backpacking Europe",
        video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        thumbnail_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg",
        duration: 58,
        views_count: 41200,
        likes_count: 3450,
        comments_count: 223,
        shares_count: 567,
        hashtags: ["travel", "europe", "backpacking", "adventure"],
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
