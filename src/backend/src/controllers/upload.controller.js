const CloudinaryService = require("../services/cloudinary.service");
const multer = require("multer");

// Configure multer for video upload
const videoUpload = multer({
  storage: CloudinaryService.videoStorage,
  limits: {
    fileSize: CloudinaryService.config.maxVideoSize,
  },
  fileFilter: CloudinaryService.videoFileFilter,
}).single("video");

// Configure multer for image upload (single)
const imageUpload = multer({
  storage: CloudinaryService.imageStorage,
  limits: {
    fileSize: CloudinaryService.config.maxImageSize,
  },
  fileFilter: CloudinaryService.imageFileFilter,
}).single("image");

// Configure multer for multiple images upload
const multipleImagesUpload = multer({
  storage: CloudinaryService.imageStorage,
  limits: {
    fileSize: CloudinaryService.config.maxImageSize,
  },
  fileFilter: CloudinaryService.imageFileFilter,
}).array("images", 10); // Max 10 images

const UploadController = {
  // POST /api/upload/video - Upload video
  async uploadVideo(req, res) {
    videoUpload(req, res, async (err) => {
      try {
        // Handle multer errors
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            const maxSizeMB =
              CloudinaryService.config.maxVideoSize / (1024 * 1024);
            return res.status(400).json({
              success: false,
              message: `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
            });
          }
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        } else if (err) {
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        }

        // Check if file exists
        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: "No video file provided",
          });
        }

        // Validate video
        const validation = CloudinaryService.validateVideo(req.file);
        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: validation.errors,
          });
        }

        // File is already uploaded to Cloudinary by multer-storage-cloudinary
        const videoData = {
          public_id: req.file.filename,
          url: req.file.path,
          format: req.file.format,
          size: req.file.size,
          duration: req.file.duration || null,
          width: req.file.width || null,
          height: req.file.height || null,
        };

        // Generate thumbnail automatically
        let thumbnail = null;
        try {
          thumbnail = await CloudinaryService.generateThumbnail(
            req.file.filename
          );
        } catch (thumbErr) {
          console.error("Thumbnail generation failed:", thumbErr);
        }

        res.json({
          success: true,
          message: "Video uploaded successfully",
          data: {
            video: videoData,
            thumbnail: thumbnail,
          },
        });
      } catch (error) {
        console.error("VIDEO UPLOAD ERROR:", error);
        res.status(500).json({
          success: false,
          message: error.message,
        });
      }
    });
  },

  // POST /api/upload/thumbnail - Upload thumbnail
  async uploadThumbnail(req, res) {
    // Set upload type for storage params
    req.uploadType = "thumbnail";

    imageUpload(req, res, async (err) => {
      try {
        // Handle multer errors
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            const maxSizeMB =
              CloudinaryService.config.maxImageSize / (1024 * 1024);
            return res.status(400).json({
              success: false,
              message: `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
            });
          }
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        } else if (err) {
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        }

        // Check if file exists
        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: "No image file provided",
          });
        }

        // Validate image
        const validation = CloudinaryService.validateImage(req.file);
        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: validation.errors,
          });
        }

        // File is already uploaded to Cloudinary
        const imageData = {
          public_id: req.file.filename,
          url: req.file.path,
          format: req.file.format,
          size: req.file.size,
          width: req.file.width || null,
          height: req.file.height || null,
        };

        res.json({
          success: true,
          message: "Thumbnail uploaded successfully",
          data: imageData,
        });
      } catch (error) {
        console.error("THUMBNAIL UPLOAD ERROR:", error);
        res.status(500).json({
          success: false,
          message: error.message,
        });
      }
    });
  },

  // POST /api/upload/avatar - Upload avatar
  async uploadAvatar(req, res) {
    // Set upload type for storage params
    req.uploadType = "avatar";

    console.log("=== AVATAR UPLOAD REQUEST ===");
    console.log("User ID:", req.user?.id);
    console.log("Upload type:", req.uploadType);
    console.log("Headers:", req.headers);

    imageUpload(req, res, async (err) => {
      try {
        if (err instanceof multer.MulterError) {
          console.error("Multer error:", err);
          if (err.code === "LIMIT_FILE_SIZE") {
            const maxSizeMB =
              CloudinaryService.config.maxImageSize / (1024 * 1024);
            return res.status(400).json({
              success: false,
              message: `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
            });
          }
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        } else if (err) {
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        }

        if (!req.file) {
          console.error("No file in request");
          return res.status(400).json({
            success: false,
            message: "No image file provided",
          });
        }

        console.log("File received:", {
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype,
          path: req.file.path
        });

        const validation = CloudinaryService.validateImage(req.file);
        if (!validation.valid) {
          console.error("Validation failed:", validation.errors);
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: validation.errors,
          });
        }

        const imageData = {
          public_id: req.file.filename,
          url: req.file.path,
          format: req.file.format,
          size: req.file.size,
          width: req.file.width || null,
          height: req.file.height || null,
        };

        console.log("Upload successful! Image data:", imageData);

        res.json({
          success: true,
          message: "Avatar uploaded successfully",
          data: imageData,
        });
      } catch (error) {
        console.error("AVATAR UPLOAD ERROR:", error);
        console.error("Error stack:", error.stack);
        res.status(500).json({
          success: false,
          message: error.message,
        });
      }
    });
  },

  // DELETE /api/upload/video/:publicId - Delete video
  async deleteVideo(req, res) {
    try {
      const { publicId } = req.params;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          message: "Public ID is required",
        });
      }

      const result = await CloudinaryService.deleteVideo(publicId);

      res.json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      console.error("DELETE VIDEO ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // DELETE /api/upload/image/:publicId - Delete image
  async deleteImage(req, res) {
    try {
      const { publicId } = req.params;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          message: "Public ID is required",
        });
      }

      const result = await CloudinaryService.deleteImage(publicId);

      res.json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      console.error("DELETE IMAGE ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // GET /api/upload/video/:publicId/info - Get video info
  async getVideoInfo(req, res) {
    try {
      const { publicId } = req.params;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          message: "Public ID is required",
        });
      }

      const info = await CloudinaryService.getVideoInfo(publicId);

      res.json({
        success: true,
        data: info,
      });
    } catch (error) {
      console.error("GET VIDEO INFO ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // POST /api/upload/images - Upload multiple images
  async uploadMultipleImages(req, res) {
    // Set upload type for storage params
    req.uploadType = "thumbnail";

    multipleImagesUpload(req, res, async (err) => {
      try {
        // Handle multer errors
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            const maxSizeMB =
              CloudinaryService.config.maxImageSize / (1024 * 1024);
            return res.status(400).json({
              success: false,
              message: `File size exceeds maximum allowed size of ${maxSizeMB}MB`,
            });
          }
          if (err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({
              success: false,
              message: "Too many files. Maximum 10 images allowed.",
            });
          }
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        } else if (err) {
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        }

        // Check if files exist
        if (!req.files || req.files.length === 0) {
          return res.status(400).json({
            success: false,
            message: "No image files provided",
          });
        }

        // Validate all images and prepare response
        const imagesData = [];
        const errors = [];

        for (let i = 0; i < req.files.length; i++) {
          const file = req.files[i];
          const validation = CloudinaryService.validateImage(file);

          if (!validation.valid) {
            errors.push({
              file: file.originalname,
              errors: validation.errors,
            });
            continue;
          }

          imagesData.push({
            public_id: file.filename,
            url: file.path,
            format: file.format,
            size: file.size,
            width: file.width || null,
            height: file.height || null,
          });
        }

        if (errors.length > 0 && imagesData.length === 0) {
          return res.status(400).json({
            success: false,
            message: "All images failed validation",
            errors: errors,
          });
        }

        res.json({
          success: true,
          message: `${imagesData.length} image(s) uploaded successfully`,
          data: imagesData,
          errors: errors.length > 0 ? errors : undefined,
        });
      } catch (error) {
        console.error("MULTIPLE IMAGES UPLOAD ERROR:", error);
        res.status(500).json({
          success: false,
          message: error.message,
        });
      }
    });
  },
};

module.exports = UploadController;
