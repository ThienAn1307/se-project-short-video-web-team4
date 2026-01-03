const cron = require("node-cron");
const PostService = require("../services/post.service");

/**
 * Scheduled Posts Publisher
 * 
 * Runs every minute to check and publish scheduled posts
 */
class ScheduledPostsPublisher {
    constructor() {
        this.job = null;
        this.isRunning = false;
    }

    /**
     * Start the cron job
     */
    start() {
        if (this.job) {
            console.log("⚠️ Scheduled posts publisher is already running");
            return;
        }

        // Run every minute: */1 * * * *
        // Format: minute hour day month weekday
        this.job = cron.schedule("*/1 * * * *", async () => {
            if (this.isRunning) {
                console.log("⏭️ Skipping scheduled posts check (previous job still running)");
                return;
            }

            try {
                this.isRunning = true;
                console.log("🕐 Checking for scheduled posts to publish...");

                const result = await PostService.publishScheduledPosts();

                if (result.published > 0) {
                    console.log(`✅ Successfully published ${result.published} scheduled posts`);
                }
            } catch (error) {
                console.error("❌ Error publishing scheduled posts:", error);
            } finally {
                this.isRunning = false;
            }
        });

        console.log("✅ Scheduled posts publisher started (runs every minute)");
    }

    /**
     * Stop the cron job
     */
    stop() {
        if (this.job) {
            this.job.stop();
            this.job = null;
            console.log("⏹️ Scheduled posts publisher stopped");
        }
    }

    /**
     * Manually trigger a check (for testing)
     */
    async triggerNow() {
        console.log("🔄 Manually triggering scheduled posts check...");
        try {
            const result = await PostService.publishScheduledPosts();
            console.log(`✅ Manual check complete: ${result.published} posts published`);
            return result;
        } catch (error) {
            console.error("❌ Error in manual trigger:", error);
            throw error;
        }
    }
}

// Export singleton instance
const scheduledPostsPublisher = new ScheduledPostsPublisher();

module.exports = scheduledPostsPublisher;
