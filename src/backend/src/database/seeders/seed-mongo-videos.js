const mongoose = require("mongoose");
const mysql = require("mysql2/promise");
require("dotenv").config();

const mongoConfig = {
  uri: process.env.MONGO_URI || "mongodb://localhost:27017/short_video_db",
};

const mysqlConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "180525",
  database: process.env.DB_NAME || "short_video_db",
};

async function seedVideos() {
  let mysqlConnection;

  try {
    console.log("🌱 Starting video seed process...\n");

    // Connect to MongoDB
    console.log("📦 Connecting to MongoDB...");
    await mongoose.connect(mongoConfig.uri);
    console.log("✅ MongoDB connected\n");

    // Connect to MySQL to get user_id
    console.log("📦 Connecting to MySQL...");
    mysqlConnection = await mysql.createConnection(mysqlConfig);
    console.log("✅ MySQL connected\n");

    // Get test user ID
    console.log('🔍 Looking for user "test"...');
    const [users] = await mysqlConnection.execute(
      "SELECT user_id FROM users WHERE username = ?",
      ["test"]
    );

    if (users.length === 0) {
      console.log('❌ User "test" not found. Please run MySQL seeders first:');
      console.log("   npx sequelize-cli db:seed:all\n");
      process.exit(1);
    }

    const testUserId = users[0].user_id;
    console.log(`✅ Found user "test" with ID: ${testUserId}\n`);

    // Create Video schema
    const VideoSchema = new mongoose.Schema(
      {
        video_id: String,
        user_id: Number,
        title: String,
        description: String,
        video_url: String,
        thumbnail_url: String,
        duration: Number,
        is_public: { type: Boolean, default: true },
        is_deleted: { type: Boolean, default: false },
        view_count: { type: Number, default: 0 },
        like_count: { type: Number, default: 0 },
        comment_count: { type: Number, default: 0 },
        share_count: { type: Number, default: 0 },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
      },
      { collection: "videos" }
    );

    const Video = mongoose.model("SeedVideo", VideoSchema);

    // Check existing videos
    const existingVideos = await Video.find({ user_id: testUserId });
    if (existingVideos.length > 0) {
      console.log(
        `⚠️  Found ${existingVideos.length} existing videos for user "test"`
      );
      console.log("   Deleting old videos...\n");
      await Video.deleteMany({ user_id: testUserId });
    }

    // Sample videos with demo Cloudinary URLs
    const sampleVideos = [
      {
        video_id: `vid_test_${Date.now()}_1`,
        user_id: testUserId,
        title: "Hướng dẫn React Hooks cơ bản",
        description:
          "Video hướng dẫn chi tiết về React Hooks: useState, useEffect, useContext và các hooks phổ biến khác. Phù hợp cho người mới bắt đầu học React.",
        // Demo URLs - trong thực tế sẽ là URLs thật từ Cloudinary sau khi upload
        video_url:
          "https://res.cloudinary.com/demo/video/upload/v1234567890/videos/react_hooks_tutorial.mp4",
        thumbnail_url:
          "https://res.cloudinary.com/demo/image/upload/v1234567890/thumbnails/react_hooks_thumb.jpg",
        duration: 180, // 3 minutes
        is_public: true,
        is_deleted: false,
        view_count: 125,
        like_count: 15,
        comment_count: 3,
        share_count: 2,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        video_id: `vid_test_${Date.now()}_2`,
        user_id: testUserId,
        title: "Node.js REST API với Express",
        description:
          "Xây dựng RESTful API hoàn chỉnh với Node.js, Express và MongoDB. Bao gồm authentication, validation và best practices.",
        video_url:
          "https://res.cloudinary.com/demo/video/upload/v1234567890/videos/nodejs_api_tutorial.mp4",
        thumbnail_url:
          "https://res.cloudinary.com/demo/image/upload/v1234567890/thumbnails/nodejs_api_thumb.jpg",
        duration: 240, // 4 minutes
        is_public: true,
        is_deleted: false,
        view_count: 89,
        like_count: 12,
        comment_count: 5,
        share_count: 1,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        video_id: `vid_test_${Date.now()}_3`,
        user_id: testUserId,
        title: "Database Design Best Practices",
        description:
          "Các nguyên tắc và best practices khi thiết kế database. Tìm hiểu về normalization, indexing, và query optimization.",
        video_url:
          "https://res.cloudinary.com/demo/video/upload/v1234567890/videos/db_design_tutorial.mp4",
        thumbnail_url:
          "https://res.cloudinary.com/demo/image/upload/v1234567890/thumbnails/db_design_thumb.jpg",
        duration: 210, // 3.5 minutes
        is_public: true,
        is_deleted: false,
        view_count: 67,
        like_count: 8,
        comment_count: 2,
        share_count: 0,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        video_id: `vid_test_${Date.now()}_4`,
        user_id: testUserId,
        title: "Git và GitHub cho người mới",
        description:
          "Hướng dẫn từ A-Z về Git và GitHub: clone, commit, push, pull, merge, resolve conflicts và các thao tác cơ bản.",
        video_url:
          "https://res.cloudinary.com/demo/video/upload/v1234567890/videos/git_github_tutorial.mp4",
        thumbnail_url:
          "https://res.cloudinary.com/demo/image/upload/v1234567890/thumbnails/git_github_thumb.jpg",
        duration: 195, // 3.25 minutes
        is_public: true,
        is_deleted: false,
        view_count: 156,
        like_count: 23,
        comment_count: 7,
        share_count: 4,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        video_id: `vid_test_${Date.now()}_5`,
        user_id: testUserId,
        title: "CSS Flexbox và Grid Layout",
        description:
          "Làm chủ CSS Flexbox và Grid để tạo responsive layouts hiện đại. Bao gồm nhiều ví dụ thực tế.",
        video_url:
          "https://res.cloudinary.com/demo/video/upload/v1234567890/videos/css_layout_tutorial.mp4",
        thumbnail_url:
          "https://res.cloudinary.com/demo/image/upload/v1234567890/thumbnails/css_layout_thumb.jpg",
        duration: 165, // 2.75 minutes
        is_public: true,
        is_deleted: false,
        view_count: 42,
        like_count: 6,
        comment_count: 1,
        share_count: 0,
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
    ];

    // Insert videos
    console.log("📹 Creating videos...\n");
    for (const videoData of sampleVideos) {
      const newVideo = new Video(videoData);
      await newVideo.save();
      console.log(
        `✅ Created: "${videoData.title}" (${videoData.duration}s, ${videoData.view_count} views)`
      );
    }

    console.log(
      `\n✅ Successfully created ${sampleVideos.length} videos for user "test"\n`
    );

    // Summary
    console.log("📊 SEED SUMMARY:");
    console.log("════════════════════════════════════════");
    console.log(`User: test (ID: ${testUserId})`);
    console.log(`Videos Created: ${sampleVideos.length}`);
    console.log(
      `Total Views: ${sampleVideos.reduce((sum, v) => sum + v.view_count, 0)}`
    );
    console.log(
      `Total Likes: ${sampleVideos.reduce((sum, v) => sum + v.like_count, 0)}`
    );
    console.log("════════════════════════════════════════");
    console.log("\n💡 NOTE: Video URLs are demo links from Cloudinary.");
    console.log("   Real videos will be uploaded through the /upload page.\n");
    console.log("🎉 Video seed completed successfully!\n");

    // Close connections
    await mysqlConnection.end();
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    if (mysqlConnection) await mysqlConnection.end();
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

// Run seed
seedVideos();
