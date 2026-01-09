/**
 * Script to fix comments_count in all videos
 * This script recalculates and updates comments_count to include both parent comments and replies
 * 
 * Run: node fix-comments-count.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Video = require('./src/models/Video_mongo');
const Comment = require('./src/models/Comment_mongo');

async function fixCommentsCount() {
  try {
    console.log('🔧 Starting comments_count fix...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all videos
    const videos = await Video.find({});
    console.log(`📊 Found ${videos.length} videos to process`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const video of videos) {
      // Count all comments for this video (parent + replies)
      const totalComments = await Comment.countDocuments({
        video_id: video._id,
        is_deleted: false
      });

      // Only update if different
      if (video.comments_count !== totalComments) {
        await Video.updateOne(
          { _id: video._id },
          { $set: { comments_count: totalComments } }
        );
        console.log(`✏️  Video ${video._id}: ${video.comments_count} → ${totalComments}`);
        updatedCount++;
      } else {
        skippedCount++;
      }
    }

    console.log('\n✅ Fix completed!');
    console.log(`   Updated: ${updatedCount} videos`);
    console.log(`   Skipped: ${skippedCount} videos (already correct)`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the script
fixCommentsCount();
