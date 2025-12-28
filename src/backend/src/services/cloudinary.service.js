const { cloudinary } = require("../config/cloudinary");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const CloudinaryService = {
    // Configuration
    config: {
        maxVideoSize: parseInt(process.env.MAX_VIDEO_SIZE) || 100 * 1024 * 1024, // 100MB
        maxImageSize: parseInt(process.env.MAX_IMAGE_SIZE) || 5 * 1024 * 1024, // 5MB
        maxVideoDuration: parseInt(process.env.MAX_VIDEO_DURATION) || 180, // 3 minutes
        allowedVideoFormats: (process.env.ALLOWED_VIDEO_FORMATS || "mp4,webm,mov,avi").split(","),
        allowedImageFormats: (process.env.ALLOWED_IMAGE_FORMATS || "jpg,jpeg,png,webp,gif").split(","),
        folders: {
            videos: process.env.CLOUDINARY_VIDEO_FOLDER || "videos",
            thumbnails: process.env.CLOUDINARY_THUMBNAIL_FOLDER || "thumbnails",
            avatars: process.env.CLOUDINARY_AVATAR_FOLDER || "avatars"
        }
    },

    // Multer storage for videos
    videoStorage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: async (req, file) => {
            return {
                folder: process.env.CLOUDINARY_VIDEO_FOLDER || "videos",
                resource_type: "video",
                allowed_formats: (process.env.ALLOWED_VIDEO_FORMATS || "mp4,webm,mov,avi").split(","),
                transformation: [
                    { quality: "auto" },
                    { fetch_format: "auto" }
                ]
            };
        }
    }),

    // Multer storage for images (thumbnails, avatars)
    imageStorage: new CloudinaryStorage({
        cloudinary: cloudinary,
        params: async (req, file) => {
            const folder = req.uploadType === "avatar"
                ? (process.env.CLOUDINARY_AVATAR_FOLDER || "avatars")
                : (process.env.CLOUDINARY_THUMBNAIL_FOLDER || "thumbnails");

            return {
                folder: folder,
                resource_type: "image",
                allowed_formats: (process.env.ALLOWED_IMAGE_FORMATS || "jpg,jpeg,png,webp,gif").split(","),
                transformation: [
                    { quality: "auto" },
                    { fetch_format: "auto" },
                    { width: 1280, height: 720, crop: "limit" }
                ]
            };
        }
    }),

    // File filter for videos
    videoFileFilter: (req, file, cb) => {
        const allowedFormats = (process.env.ALLOWED_VIDEO_FORMATS || "mp4,webm,mov,avi").split(",");
        const ext = file.originalname.split(".").pop().toLowerCase();

        if (allowedFormats.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid video format. Allowed: ${allowedFormats.join(", ")}`), false);
        }
    },

    // File filter for images
    imageFileFilter: (req, file, cb) => {
        const allowedFormats = (process.env.ALLOWED_IMAGE_FORMATS || "jpg,jpeg,png,webp,gif").split(",");
        const ext = file.originalname.split(".").pop().toLowerCase();

        if (allowedFormats.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid image format. Allowed: ${allowedFormats.join(", ")}`), false);
        }
    },

    // Upload video to Cloudinary
    async uploadVideo(file) {
        try {
            const result = await cloudinary.uploader.upload(file.path, {
                resource_type: "video",
                folder: this.config.folders.videos,
                transformation: [
                    { quality: "auto" },
                    { fetch_format: "auto" }
                ]
            });

            return {
                public_id: result.public_id,
                url: result.secure_url,
                format: result.format,
                duration: result.duration,
                width: result.width,
                height: result.height,
                size: result.bytes,
                created_at: result.created_at
            };
        } catch (error) {
            throw new Error(`Video upload failed: ${error.message}`);
        }
    },

    // Upload image to Cloudinary
    async uploadImage(file, type = "thumbnail") {
        try {
            const folder = type === "avatar"
                ? this.config.folders.avatars
                : this.config.folders.thumbnails;

            const result = await cloudinary.uploader.upload(file.path, {
                resource_type: "image",
                folder: folder,
                transformation: [
                    { quality: "auto" },
                    { fetch_format: "auto" },
                    { width: 1280, height: 720, crop: "limit" }
                ]
            });

            return {
                public_id: result.public_id,
                url: result.secure_url,
                format: result.format,
                width: result.width,
                height: result.height,
                size: result.bytes,
                created_at: result.created_at
            };
        } catch (error) {
            throw new Error(`Image upload failed: ${error.message}`);
        }
    },

    // Generate thumbnail from video
    async generateThumbnail(videoPublicId) {
        try {
            // Generate thumbnail at 1 second mark
            const thumbnailUrl = cloudinary.url(videoPublicId, {
                resource_type: "video",
                transformation: [
                    { width: 1280, height: 720, crop: "fill" },
                    { quality: "auto" },
                    { fetch_format: "jpg" },
                    { start_offset: "1" }
                ]
            });

            return {
                url: thumbnailUrl,
                public_id: `${videoPublicId}_thumbnail`
            };
        } catch (error) {
            throw new Error(`Thumbnail generation failed: ${error.message}`);
        }
    },

    // Transcode video (convert to different formats)
    async transcodeVideo(videoPublicId, targetFormat = "mp4") {
        try {
            const transcodedUrl = cloudinary.url(videoPublicId, {
                resource_type: "video",
                transformation: [
                    { quality: "auto" },
                    { fetch_format: targetFormat }
                ]
            });

            return {
                url: transcodedUrl,
                format: targetFormat
            };
        } catch (error) {
            throw new Error(`Video transcoding failed: ${error.message}`);
        }
    },

    // Get video info
    async getVideoInfo(publicId) {
        try {
            const result = await cloudinary.api.resource(publicId, {
                resource_type: "video"
            });

            return {
                public_id: result.public_id,
                url: result.secure_url,
                format: result.format,
                duration: result.duration,
                width: result.width,
                height: result.height,
                size: result.bytes,
                created_at: result.created_at
            };
        } catch (error) {
            throw new Error(`Failed to get video info: ${error.message}`);
        }
    },

    // Delete video from Cloudinary
    async deleteVideo(publicId) {
        try {
            const result = await cloudinary.uploader.destroy(publicId, {
                resource_type: "video"
            });

            return {
                result: result.result,
                message: result.result === "ok" ? "Video deleted successfully" : "Video not found"
            };
        } catch (error) {
            throw new Error(`Video deletion failed: ${error.message}`);
        }
    },

    // Delete image from Cloudinary
    async deleteImage(publicId) {
        try {
            const result = await cloudinary.uploader.destroy(publicId, {
                resource_type: "image"
            });

            return {
                result: result.result,
                message: result.result === "ok" ? "Image deleted successfully" : "Image not found"
            };
        } catch (error) {
            throw new Error(`Image deletion failed: ${error.message}`);
        }
    },

    // Validate video file
    validateVideo(file) {
        const errors = [];

        // Check file size
        if (file.size > this.config.maxVideoSize) {
            const maxSizeMB = this.config.maxVideoSize / (1024 * 1024);
            errors.push(`File size exceeds maximum allowed size of ${maxSizeMB}MB`);
        }

        // Check file format
        const ext = file.originalname.split(".").pop().toLowerCase();
        if (!this.config.allowedVideoFormats.includes(ext)) {
            errors.push(`Invalid format. Allowed: ${this.config.allowedVideoFormats.join(", ")}`);
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    // Validate image file
    validateImage(file) {
        const errors = [];

        // Check file size
        if (file.size > this.config.maxImageSize) {
            const maxSizeMB = this.config.maxImageSize / (1024 * 1024);
            errors.push(`File size exceeds maximum allowed size of ${maxSizeMB}MB`);
        }

        // Check file format
        const ext = file.originalname.split(".").pop().toLowerCase();
        if (!this.config.allowedImageFormats.includes(ext)) {
            errors.push(`Invalid format. Allowed: ${this.config.allowedImageFormats.join(", ")}`);
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    // Get upload progress (for streaming uploads)
    createUploadStream(folder, resourceType = "video") {
        return cloudinary.uploader.upload_stream(
            {
                resource_type: resourceType,
                folder: folder,
                transformation: [
                    { quality: "auto" },
                    { fetch_format: "auto" }
                ]
            }
        );
    }
};

module.exports = CloudinaryService;
