// src/frontend/src/services/uploadService.js

import { API_URL } from "@/lib/config";
import axios from "axios";

// Base URL cho upload API - dùng chung với API chính
const uploadBaseURL = API_URL;

// Tạo axios instance riêng cho upload
// NOTE: Không set Content-Type ở đây vì khi upload file với FormData,
// browser sẽ tự động set Content-Type kèm boundary cho multipart/form-data
const uploadClient = axios.create({
  baseURL: uploadBaseURL,
});

// Thêm interceptor để tự động gắn token
uploadClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const accessToken = localStorage.getItem("accessToken");
      // console.log("=== UPLOAD TOKEN DEBUG ===");
      // console.log("Token found:", accessToken ? "Yes" : "No");

      if (accessToken) {
        // Check token format
        const parts = accessToken.split(".");
        // console.log(
        //   "Token parts count:",
        //   parts.length,
        //   "(JWT should have 3 parts)"
        // );

        if (parts.length === 3) {
          // console.log("✅ Token format is valid JWT");

          // Try to decode payload to see userId
          try {
            const payload = JSON.parse(atob(parts[1]));
            // console.log("Token payload:", payload);
            // console.log("User ID in token:", payload.id);
            // console.log(
            //   "Token expires:",
            //   new Date(payload.exp * 1000).toLocaleString()
            // );
          } catch (e) {
            console.error("❌ Cannot decode token payload:", e);
          }
        } else {
          console.error("❌ Token format is INVALID! Not a proper JWT");
        }

        config.headers["Authorization"] = `Bearer ${accessToken}`;
        // console.log("Authorization header set");
      } else {
        console.warn("⚠️ No access token found");
      }
      // console.log("=========================");
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Thêm interceptor để xử lý error
uploadClient.interceptors.response.use(
  (response) => {
    // console.log("Upload response success:", response.status);
    return response;
  },
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || error.message;

      console.error(`Upload error [${status}]:`, message);
      console.error("Upload error details:", {
        status,
        message,
        url: error.config?.url,
        headers: error.config?.headers,
      });

      if (status === 401 || status === 403) {
        console.error("Authentication failed. Please login again.");
        console.error(
          "Current token:",
          localStorage.getItem("accessToken") ? "exists" : "missing"
        );
      }
    }
    return Promise.reject(error);
  }
);

export const uploadService = {
  /**
   * Upload video lên server
   * @param {File} videoFile - File video cần upload
   * @param {Function} onProgress - Callback để track progress (optional)
   * @returns {Promise} Promise với data chứa video URL và thumbnail URL
   */
  uploadVideo: async (videoFile, onProgress) => {
    const formData = new FormData();
    formData.append("video", videoFile);

    const config = {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    };

    const response = await uploadClient.post("/upload/video", formData, config);
    return response.data;
  },

  /**
   * Upload thumbnail image
   * @param {File} imageFile - File ảnh thumbnail
   * @param {Function} onProgress - Callback để track progress (optional)
   */
  uploadThumbnail: async (imageFile, onProgress) => {
    const formData = new FormData();
    formData.append("image", imageFile);

    const config = {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    };

    const response = await uploadClient.post(
      "/upload/thumbnail",
      formData,
      config
    );
    return response.data;
  },

  /**
   * Upload avatar image
   * @param {File} imageFile - File ảnh avatar
   * @param {Function} onProgress - Callback để track progress (optional)
   */
  uploadAvatar: async (imageFile, onProgress) => {
    const formData = new FormData();
    formData.append("image", imageFile);

    const config = {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    };

    const response = await uploadClient.post(
      "/upload/avatar",
      formData,
      config
    );
    return response.data;
  },

  /**
   * Lấy thông tin video từ Cloudinary
   * @param {string} publicId - Public ID của video trên Cloudinary
   */
  getVideoInfo: async (publicId) => {
    // Encode publicId để handle special characters
    const encodedPublicId = encodeURIComponent(publicId);
    const response = await uploadClient.get(`/video/${encodedPublicId}/info`);
    return response.data;
  },

  /**
   * Xóa video từ Cloudinary
   * @param {string} publicId - Public ID của video trên Cloudinary
   */
  deleteVideo: async (publicId) => {
    const encodedPublicId = encodeURIComponent(publicId);
    const response = await uploadClient.delete(`/video/${encodedPublicId}`);
    return response.data;
  },

  /**
   * Xóa image từ Cloudinary
   * @param {string} publicId - Public ID của image trên Cloudinary
   */
  deleteImage: async (publicId) => {
    const encodedPublicId = encodeURIComponent(publicId);
    const response = await uploadClient.delete(`/image/${encodedPublicId}`);
    return response.data;
  },

  /**
   * Validate video file trước khi upload
   * @param {File} file - File cần validate
   * @param {Object} options - { maxSize, allowedFormats, maxDuration }
   */
  validateVideoFile: (file, options = {}) => {
    const {
      maxSize = 100 * 1024 * 1024, // 100MB default
      allowedFormats = [
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
      ],
    } = options;

    const errors = [];

    // Kiểm tra định dạng
    if (!allowedFormats.includes(file.type)) {
      errors.push(`Invalid format. Allowed: ${allowedFormats.join(", ")}`);
    }

    // Kiểm tra kích thước
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      errors.push(`File size exceeds ${maxSizeMB}MB`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Validate image file trước khi upload
   * @param {File} file - File cần validate
   * @param {Object} options - { maxSize, allowedFormats }
   */
  validateImageFile: (file, options = {}) => {
    const {
      maxSize = 5 * 1024 * 1024, // 5MB default
      allowedFormats = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
      ],
    } = options;

    const errors = [];

    // Kiểm tra định dạng
    if (!allowedFormats.includes(file.type)) {
      errors.push(`Invalid format. Allowed: ${allowedFormats.join(", ")}`);
    }

    // Kiểm tra kích thước
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      errors.push(`File size exceeds ${maxSizeMB}MB`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Helper: Get video duration từ file
   * @param {File} videoFile - Video file
   * @returns {Promise<number>} Duration in seconds
   */
  getVideoDuration: (videoFile) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(Math.round(video.duration));
      };

      video.onerror = () => {
        reject(new Error("Failed to load video metadata"));
      };

      video.src = URL.createObjectURL(videoFile);
    });
  },

  /**
   * Helper: Generate thumbnail từ video file (client-side)
   * @param {File} videoFile - Video file
   * @param {number} seekTime - Thời điểm tạo thumbnail (seconds)
   * @returns {Promise<Blob>} Thumbnail image blob
   */
  generateThumbnailFromVideo: (videoFile, seekTime = 1) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      video.preload = "metadata";
      video.currentTime = seekTime;

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            window.URL.revokeObjectURL(video.src);
            resolve(blob);
          },
          "image/jpeg",
          0.9
        );
      };

      video.onerror = () => {
        reject(new Error("Failed to generate thumbnail"));
      };

      video.src = URL.createObjectURL(videoFile);
    });
  },

  /**
   * Helper: Format file size
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted size string
   */
  formatFileSize: (bytes) => {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  },

  /**
   * Helper: Upload video với validation tự động
   * @param {File} videoFile - Video file
   * @param {Function} onProgress - Progress callback
   * @returns {Promise} Upload result
   */
  uploadVideoWithValidation: async (videoFile, onProgress) => {
    // Validate file
    const validation = uploadService.validateVideoFile(videoFile);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(", "));
    }

    // Get duration
    try {
      const duration = await uploadService.getVideoDuration(videoFile);

      // Check max duration (180 seconds)
      if (duration > 180) {
        throw new Error("Video duration exceeds 3 minutes");
      }

      // Upload
      const result = await uploadService.uploadVideo(videoFile, onProgress);

      return {
        ...result,
        duration,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Trim/cut video
   * @param {string} videoUrl - URL of the video to trim
   * @param {number} startTime - Start time in seconds
   * @param {number} endTime - End time in seconds
   * @param {Function} onProgress - Progress callback (optional)
   * @returns {Promise} Trimmed video data with new URL and thumbnail
   */
  trimVideo: async (videoUrl, startTime, endTime, onProgress) => {
    try {
      // console.log("=== Trimming video ===");
      // console.log("Video URL:", videoUrl);
      // console.log("Start time:", startTime);
      // console.log("End time:", endTime);

      const response = await uploadClient.post("/videos/trim", {
        videoUrl,
        startTime,
        endTime,
      });

      // console.log("Trim response:", response.data);

      return response.data;
    } catch (error) {
      console.error("Trim video error:", error);
      throw new Error(error.response?.data?.message || "Failed to trim video");
    }
  },

  /**
   * Get video metadata
   * @param {string} videoUrl - URL of the video
   * @returns {Promise} Video metadata
   */
  getVideoMetadata: async (videoUrl) => {
    try {
      const response = await uploadClient.post("/videos/metadata", {
        videoUrl,
      });

      return response.data;
    } catch (error) {
      console.error("Get metadata error:", error);
      throw new Error(
        error.response?.data?.message || "Failed to get video metadata"
      );
    }
  },
};
