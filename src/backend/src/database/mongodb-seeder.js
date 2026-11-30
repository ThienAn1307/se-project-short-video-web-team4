const mongoose = require("mongoose");
const mysql = require("mysql2/promise");
require("dotenv").config();

const Video = require("../models/Video_mongo");
const Comment = require("../models/Comment_mongo");
const Like = require("../models/Like_mongo");
const Hashtag = require("../models/Hashtag_mongo");

async function seedMongoDB() {
  let mysqlConnection;
  try {
    // Connect to MySQL to get test user ID
    console.log("📦 Connecting to MySQL...");
    mysqlConnection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASS,
      database: process.env.DB_NAME || "short_video_db",
      // Same TLS switch as the Sequelize configs (needed for TiDB Cloud)
      ...(process.env.DB_SSL === "true" && {
        ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      }),
    });
    console.log("✅ MySQL connected");

    // Get test user ID
    const [testUsers] = await mysqlConnection.execute(
      "SELECT user_id FROM users WHERE username = ?",
      ["test"]
    );
    const testUserId = testUsers.length > 0 ? testUsers[0].user_id : 23;
    console.log(`🔍 Test user ID: ${testUserId}\n`);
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
        user_id: testUserId,
        category_id: 1,
        title: "Test Image Post",
        description: "This is a test image post",
        video_url:
          "https://res.cloudinary.com/dvmkiea0y/image/upload/v1767247346/avatars/haxzqhoylonbm6coobre.jpg",
        thumbnail_url:
          "https://res.cloudinary.com/dvmkiea0y/image/upload/v1767247346/avatars/haxzqhoylonbm6coobre.jpg",
        duration: 1,
        views_count: 0,
        likes_count: 0,
        comments_count: 0,
        shares_count: 0,
        hashtags: ["test"],
        privacy: "public",
      },
    ]);
    console.log(`✅ Seeded ${videos.length} videos`);

    // Skip seeding comments, likes, and hashtags for minimal test data
    console.log("✅ Skipped comments, likes, and hashtags seeding");

    console.log("🎉 MongoDB seeding completed successfully!");

    // Close MySQL connection
    if (mysqlConnection) await mysqlConnection.end();

    process.exit(0);
  } catch (error) {
    console.error("❌ MongoDB seeding error:", error);
    if (mysqlConnection) await mysqlConnection.end();
    process.exit(1);
  }
}

// Run seeder
if (require.main === module) {
  seedMongoDB();
}

module.exports = seedMongoDB;
