const path = require("path");
const fs = require("fs").promises;
const crypto = require("crypto");

const UploadService = {
    // Cấu hình upload
    config: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024, // 100MB
        uploadPath: process.env.UPLOAD_PATH || "./uploads",
        allowedVideoTypes: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
        allowedImageTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
        allowedAudioTypes: ["audio/mpeg", "audio/wav", "audio/ogg"]
    },

    // Khởi tạo thư mục upload
    async initUploadDirectories() {
        const directories = [
            path.join(this.config.uploadPath, "videos"),
            path.join(this.config.uploadPath, "thumbnails"),
            path.join(this.config.uploadPath, "avatars"),
            path.join(this.config.uploadPath, "audio")
        ];

        for (const dir of directories) {
            try {
                await fs.access(dir);
            } catch {
                await fs.mkdir(dir, { recursive: true });
            }
        }
    },

    // Tạo tên file unique
    generateUniqueFilename(originalName) {
        const ext = path.extname(originalName);
        const timestamp = Date.now();
        const randomString = crypto.randomBytes(8).toString("hex");
        return `${timestamp}-${randomString}${ext}`;
    },

    // Validate file type
    validateFileType(mimetype, category) {
        let allowedTypes;

        switch (category) {
            case "video":
                allowedTypes = this.config.allowedVideoTypes;
                break;
            case "image":
                allowedTypes = this.config.allowedImageTypes;
                break;
            case "audio":
                allowedTypes = this.config.allowedAudioTypes;
                break;
            default:
                throw new Error("Invalid file category");
        }

        if (!allowedTypes.includes(mimetype)) {
            throw new Error(`Invalid file type. Allowed types: ${allowedTypes.join(", ")}`);
        }

        return true;
    },

    // Validate file size
    validateFileSize(size) {
        if (size > this.config.maxFileSize) {
            const maxSizeMB = this.config.maxFileSize / (1024 * 1024);
            throw new Error(`File size exceeds maximum allowed size of ${maxSizeMB}MB`);
        }
        return true;
    },

    // Upload video
    async uploadVideo(file) {
        try {
            this.validateFileType(file.mimetype, "video");
            this.validateFileSize(file.size);

            const filename = this.generateUniqueFilename(file.originalname);
            const uploadDir = path.join(this.config.uploadPath, "videos");
            const filePath = path.join(uploadDir, filename);

            // Ensure directory exists
            await this.initUploadDirectories();

            // Save file
            await fs.writeFile(filePath, file.buffer);

            return {
                filename,
                path: filePath,
                url: `/uploads/videos/${filename}`,
                size: file.size,
                mimetype: file.mimetype
            };
        } catch (err) {
            throw new Error(`Video upload failed: ${err.message}`);
        }
    },

    // Upload image (thumbnail, avatar)
    async uploadImage(file, category = "thumbnails") {
        try {
            this.validateFileType(file.mimetype, "image");
            this.validateFileSize(file.size);

            const filename = this.generateUniqueFilename(file.originalname);
            const uploadDir = path.join(this.config.uploadPath, category);
            const filePath = path.join(uploadDir, filename);

            // Ensure directory exists
            await this.initUploadDirectories();

            // Save file
            await fs.writeFile(filePath, file.buffer);

            return {
                filename,
                path: filePath,
                url: `/uploads/${category}/${filename}`,
                size: file.size,
                mimetype: file.mimetype
            };
        } catch (err) {
            throw new Error(`Image upload failed: ${err.message}`);
        }
    },

    // Upload audio
    async uploadAudio(file) {
        try {
            this.validateFileType(file.mimetype, "audio");
            this.validateFileSize(file.size);

            const filename = this.generateUniqueFilename(file.originalname);
            const uploadDir = path.join(this.config.uploadPath, "audio");
            const filePath = path.join(uploadDir, filename);

            // Ensure directory exists
            await this.initUploadDirectories();

            // Save file
            await fs.writeFile(filePath, file.buffer);

            return {
                filename,
                path: filePath,
                url: `/uploads/audio/${filename}`,
                size: file.size,
                mimetype: file.mimetype
            };
        } catch (err) {
            throw new Error(`Audio upload failed: ${err.message}`);
        }
    },

    // Delete file
    async deleteFile(filePath) {
        try {
            await fs.unlink(filePath);
            return { message: "File deleted successfully" };
        } catch (err) {
            throw new Error(`File deletion failed: ${err.message}`);
        }
    },

    // Get file info
    async getFileInfo(filePath) {
        try {
            const stats = await fs.stat(filePath);
            return {
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime,
                isFile: stats.isFile()
            };
        } catch (err) {
            throw new Error(`Failed to get file info: ${err.message}`);
        }
    },

    // Clean up old files (older than specified days)
    async cleanupOldFiles(days = 30) {
        const directories = [
            path.join(this.config.uploadPath, "videos"),
            path.join(this.config.uploadPath, "thumbnails"),
            path.join(this.config.uploadPath, "avatars"),
            path.join(this.config.uploadPath, "audio")
        ];

        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        let deletedCount = 0;

        for (const dir of directories) {
            try {
                const files = await fs.readdir(dir);

                for (const file of files) {
                    const filePath = path.join(dir, file);
                    const stats = await fs.stat(filePath);

                    if (stats.mtime < cutoffDate) {
                        await fs.unlink(filePath);
                        deletedCount++;
                    }
                }
            } catch (err) {
                console.error(`Error cleaning up ${dir}:`, err);
            }
        }

        return { message: `Deleted ${deletedCount} old files` };
    }
};

module.exports = UploadService;
