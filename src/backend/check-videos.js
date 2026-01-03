const mongoose = require("mongoose");

mongoose
  .connect("mongodb://localhost:27017/se-project-video")
  .then(async () => {
    console.log("Connected to MongoDB");

    const VideoSchema = new mongoose.Schema(
      {},
      { collection: "videos", strict: false }
    );
    const Video = mongoose.model("CheckVideo", VideoSchema);

    // Count total videos
    const total = await Video.countDocuments({});
    console.log("\n=== Total videos in database:", total);

    // Find videos for user_id 22
    const user22Videos = await Video.find({ user_id: 22 }).limit(5);
    console.log("\n=== Videos for user_id 22:", user22Videos.length);
    if (user22Videos.length > 0) {
      console.log("\nFirst video:");
      console.log(JSON.stringify(user22Videos[0], null, 2));
    }

    // Sample all videos to see what user_ids exist
    const allSamples = await Video.find({}).limit(10);
    console.log("\n=== Sample videos (user_id, title, is_public, is_deleted):");
    allSamples.forEach((v) => {
      console.log({
        user_id: v.user_id,
        title: v.title,
        is_public: v.is_public,
        is_deleted: v.is_deleted,
      });
    });

    process.exit(0);
  })
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });
