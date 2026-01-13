"use client";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useRouter } from "next/navigation";
import { uploadService } from "../../../services/uploadService";
import { postService } from "../../../services/postService";
import {
  UploadCloud,
  HardDrive,
  FileVideo,
  MonitorSmartphone,
  Film,
  X,
  Check,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  Scissors,
} from "lucide-react";

const guideItems = [
  {
    title: "Dung lượng và thời gian",
    description:
      "Dung lượng tối đa: 100MB, Thời gian video: 2 phút. Ảnh: 5MB/ảnh, tối đa 5 ảnh.",
    icon: HardDrive,
  },
  {
    title: "Định dạng tập tin",
    description: 'Video: "mp4". Ảnh: "jpg", "png", "webp".',
    icon: Film,
  },
  {
    title: "Độ phân giải",
    description: "Video: 1080p, 1440p, 4K. Ảnh: tối thiểu 720x720.",
    icon: FileVideo,
  },
  {
    title: "Tỷ lệ khung hình",
    description: "Đề xuất: 16:9 cho chế độ ngang, 9:16 cho chế độ dọc.",
    icon: MonitorSmartphone,
  },
];

const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DURATION = 2 * 60; // 2 phút
const MAX_IMAGES = 5;

export default function Page() {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const dropZoneRef = useRef(null);
  const { user } = useAuth();
  const router = useRouter();

  // States
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileType, setFileType] = useState(null); // 'video' or 'image'
  const [previews, setPreviews] = useState([]);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoResolution, setVideoResolution] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Video trimmer states
  const [showTrimmer, setShowTrimmer] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  // Schedule states
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  // Upload states
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [validationWarnings, setValidationWarnings] = useState([]);

  // Form states
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    privacy: "followers",
    schedule: "now",
    category_id: 1,
  });

  const [uploadedUrls, setUploadedUrls] = useState([]);

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const validateFiles = (files) => {
    const errors = [];
    const warnings = [];
    const filesArray = Array.from(files);

    if (filesArray.length === 0) {
      return { valid: false, errors: ["Vui lòng chọn file"], warnings: [] };
    }

    // Kiểm tra loại file
    const isVideo = filesArray[0].type.startsWith("video/");
    const isImage = filesArray[0].type.startsWith("image/");

    if (!isVideo && !isImage) {
      return {
        valid: false,
        errors: ["Chỉ hỗ trợ file video hoặc ảnh"],
        warnings: [],
      };
    }

    // Nếu là video
    if (isVideo) {
      if (filesArray.length > 1) {
        errors.push("Chỉ được tải lên 1 video");
      }
      if (filesArray[0].size > MAX_VIDEO_SIZE) {
        errors.push(
          `Video vượt quá dung lượng cho phép (${(
            MAX_VIDEO_SIZE /
            (1024 * 1024 * 1024)
          ).toFixed(1)}GB)`
        );
      }
      // Note: Duration will be checked after video loads
    }

    // Nếu là ảnh
    if (isImage) {
      // Kiểm tra tất cả files phải là ảnh
      const allImages = filesArray.every((f) => f.type.startsWith("image/"));
      if (!allImages) {
        errors.push("Không thể kết hợp video và ảnh");
      }

      // Warning nếu quá nhiều ảnh, nhưng vẫn cho vào
      if (filesArray.length > MAX_IMAGES) {
        warnings.push(
          `Bạn đã chọn ${filesArray.length} ảnh. Vui lòng xóa bớt để chỉ còn tối đa ${MAX_IMAGES} ảnh.`
        );
      }

      // Kiểm tra size từng ảnh
      filesArray.forEach((file, idx) => {
        if (file.size > MAX_IMAGE_SIZE) {
          errors.push(
            `Ảnh ${idx + 1} vượt quá ${MAX_IMAGE_SIZE / (1024 * 1024)}MB`
          );
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      type: isVideo ? "video" : "image",
    };
  };

  const handleFileSelect = (files) => {
    if (!files || files.length === 0) return;

    const validation = validateFiles(files);

    // Nếu có lỗi nghiêm trọng, không cho vào
    if (!validation.valid) {
      setUploadError(validation.errors.join(". "));
      return;
    }

    setUploadError(null);
    setValidationWarnings(validation.warnings);

    const filesArray = Array.from(files);
    setSelectedFiles(filesArray);
    setFileType(validation.type);

    // Tạo preview URLs
    const previewUrls = filesArray.map((file) => URL.createObjectURL(file));
    setPreviews(previewUrls);

    // Tự động điền title từ tên file đầu tiên
    if (!formData.title) {
      const fileName = filesArray[0].name.replace(/\.[^/.]+$/, "");
      setFormData((prev) => ({ ...prev, title: fileName }));
    }
  };

  const handleVideoMetadata = (e) => {
    const video = e.target;
    setVideoDuration(video.duration);
    setVideoResolution(`${video.videoWidth}x${video.videoHeight}`);
    setTrimEnd(video.duration); // Set default trim end to full duration

    // Check duration and add warning if too long
    if (video.duration > MAX_DURATION) {
      const minutes = Math.floor(video.duration / 60);
      const seconds = Math.floor(video.duration % 60);
      setValidationWarnings([
        `Video dài ${minutes}:${seconds
          .toString()
          .padStart(2, "0")} (vượt quá ${
          MAX_DURATION / 60
        } phút). Vui lòng cắt video ngắn lại.`,
      ]);
    } else {
      setValidationWarnings([]);
    }
  };

  const handleTrimVideo = () => {
    setShowTrimmer(true);
  };

  const handleApplyTrim = async () => {
    const trimmedDuration = trimEnd - trimStart;

    if (trimmedDuration > MAX_DURATION) {
      alert(
        `Phần cắt vẫn dài hơn ${
          MAX_DURATION / 60
        } phút. Vui lòng chọn khoảng thời gian ngắn hơn.`
      );
      return;
    }

    if (trimmedDuration < 1) {
      alert("Phần cắt quá ngắn. Vui lòng chọn ít nhất 1 giây.");
      return;
    }

    try {
      setIsUploading(true);
      setUploadError(null);
      setUploadProgress(0);

      // console.log("=== Starting video trim ===");

      // If video not uploaded yet, upload first
      let videoUrl;
      if (uploadedUrls.length === 0) {
        // console.log("Uploading video first...");
        setUploadProgress(10);

        const uploadResult = await uploadService.uploadVideo(
          selectedFiles[0],
          (progress) => {
            // Reserve first 50% for upload
            setUploadProgress(Math.round(progress * 0.5));
          }
        );

        videoUrl = uploadResult.data.video.url;
        // console.log("Video uploaded:", videoUrl);
      } else {
        videoUrl = uploadedUrls[0].url;
      }

      // console.log("Trimming video...");
      // console.log("Video URL:", videoUrl);
      // console.log("Trim range:", trimStart, "-", trimEnd);

      setUploadProgress(50);

      // Call trim API
      const trimResult = await uploadService.trimVideo(
        videoUrl,
        trimStart,
        trimEnd
      );

      // console.log("Trim result:", trimResult);
      setUploadProgress(100);

      // Update uploaded URLs with trimmed video
      setUploadedUrls([
        {
          type: "video",
          url: trimResult.data.video.url,
          thumbnail: trimResult.data.thumbnail.url,
        },
      ]);

      // Update duration và clear warnings
      setVideoDuration(trimmedDuration);
      setValidationWarnings([]);
      setShowTrimmer(false);

      alert("✅ Cắt video thành công!");
    } catch (error) {
      console.error("Trim error:", error);
      setUploadError(error.message || "Lỗi khi cắt video");
      alert("❌ Lỗi khi cắt video: " + (error.message || "Unknown error"));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Drag & Drop handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  };

  const handleReplaceFile = () => {
    setSelectedFiles([]);
    setPreviews([]);
    setFileType(null);
    setUploadedUrls([]);
    setUploadProgress(0);
    setUploadError(null);
    setValidationWarnings([]);
    handlePickFile();
  };

  const handleRemoveImage = (index) => {
    const newFiles = selectedFiles.filter((_, idx) => idx !== index);
    const newPreviews = previews.filter((_, idx) => idx !== index);

    // Revoke URL của ảnh bị xóa
    URL.revokeObjectURL(previews[index]);

    setSelectedFiles(newFiles);
    setPreviews(newPreviews);

    // Update warnings
    if (newFiles.length <= MAX_IMAGES) {
      setValidationWarnings([]);
    } else {
      setValidationWarnings([
        `Bạn đã chọn ${newFiles.length} ảnh. Vui lòng xóa bớt để chỉ còn tối đa ${MAX_IMAGES} ảnh.`,
      ]);
    }

    // Nếu xóa hết, reset
    if (newFiles.length === 0) {
      handleCancel();
    }
  };

  const handleCancel = () => {
    // Clean up previews
    previews.forEach((url) => URL.revokeObjectURL(url));

    setSelectedFiles([]);
    setPreviews([]);
    setFileType(null);
    setUploadedUrls([]);
    setUploadProgress(0);
    setUploadError(null);
    setValidationWarnings([]);
    setFormData({
      title: "",
      description: "",
      privacy: "followers",
      schedule: "now",
      category_id: 1,
    });
  };

  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    try {
      const uploadedFiles = [];

      if (fileType === "video") {
        // Upload video
        const videoResult = await uploadService.uploadVideo(
          selectedFiles[0],
          (progress) => setUploadProgress(progress)
        );
        uploadedFiles.push({
          type: "video",
          url: videoResult.data.video.url,
          thumbnail: videoResult.data.thumbnail?.url || null,
        });
      } else {
        // Upload multiple images
        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          const result = await uploadService.uploadThumbnail(
            file,
            (progress) => {
              const totalProgress =
                ((i + progress / 100) / selectedFiles.length) * 100;
              setUploadProgress(Math.round(totalProgress));
            }
          );
          uploadedFiles.push({
            type: "image",
            url: result.data.url,
          });
        }
      }

      setUploadedUrls(uploadedFiles);
      return uploadedFiles;
    } catch (error) {
      console.error("Upload error:", error);
      setUploadError(error.response?.data?.message || "Lỗi upload file");
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    // Validation tiêu đề bắt buộc
    if (!formData.title.trim()) {
      setUploadError("Vui lòng nhập tiêu đề");
      return;
    }

    // Kiểm tra validation trước khi submit
    if (validationWarnings.length > 0) {
      setUploadError("Vui lòng xử lý các cảnh báo trước khi đăng");
      return;
    }

    // Kiểm tra schedule nếu chọn lên lịch
    if (formData.schedule === "schedule" && (!scheduleDate || !scheduleTime)) {
      setUploadError("Vui lòng chọn ngày và giờ đăng bài");
      return;
    }

    // Kiểm tra đã đăng nhập chưa
    if (!user) {
      setUploadError("Vui lòng đăng nhập để đăng bài");
      return;
    }

    try {
      setIsUploading(true);
      setUploadError(null);

      // console.log("=== Starting upload process ===");
      // console.log("User:", user);
      // console.log("Files:", selectedFiles);
      // console.log("File type:", fileType);

      // Check token validity
      const token = localStorage.getItem("accessToken");
      if (!token) {
        alert("⚠️ Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!");
        logout();
        router.push("/login");
        return;
      }

      // Nếu chưa upload, upload trước
      let urls = uploadedUrls;

      if (urls.length === 0) {
        // console.log("Uploading files...");
        urls = await handleUploadFiles();
        // console.log("Files uploaded:", urls);
      }

      if (!urls || urls.length === 0) {
        throw new Error("Upload file thất bại");
      }

      // Parse hashtags từ description
      const hashtags = (formData.description.match(/#\w+/g) || []).map((tag) =>
        tag.toLowerCase()
      );

      // Tạo post data theo format backend yêu cầu
      const postData = {
        category_id: parseInt(formData.category_id), // Convert to number
        title: formData.title.trim(),
        description: formData.description.trim() || "",
        privacy: formData.privacy,
        hashtags: hashtags.length > 0 ? hashtags : undefined,
      };

      // Add scheduled_at if user selected schedule
      if (formData.schedule === "schedule" && scheduleDate && scheduleTime) {
        // Combine date and time into ISO string
        const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
        postData.scheduled_at = scheduledDateTime.toISOString();
        // console.log("📅 Scheduling post for:", scheduledDateTime);
      }

      if (fileType === "video") {
        postData.video_url = urls[0].url;
        postData.thumbnail_url = urls[0].thumbnail || null;
        postData.duration = Math.round(videoDuration); // Already a number
      } else {
        // For images, use first image as thumbnail and video_url
        // Backend yêu cầu duration > 0, nên set 1 cho ảnh
        postData.video_url = urls[0].url;
        postData.thumbnail_url = urls[0].url;
        postData.duration = 1; // Set minimum duration for images

        // Nếu có nhiều hơn 1 ảnh, lưu tất cả vào images array
        if (urls.length > 1) {
          postData.images = urls.map((img) => ({
            url: img.url,
            public_id: img.public_id || "",
            width: img.width || 0,
            height: img.height || 0,
          }));
        }
      }

      // console.log("Creating post with data:", postData);

      const response = await postService.createPost(postData);

      // console.log("Post created successfully:", response);

      // Show success message
      if (formData.schedule === "schedule") {
        const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
        const formattedDate = scheduledDateTime.toLocaleString("vi-VN");
        alert(`✅ Đã lên lịch đăng bài vào ${formattedDate}!`);
      } else {
        alert("✅ Đăng bài thành công!");
      }

      // Redirect về profile của user để xem bài đăng mới
      // Thêm timestamp để force refresh
      const timestamp = Date.now();
      router.push(`/profile/${user.id}?refresh=${timestamp}`);

      // Alternative: có thể redirect tới bài đăng chi tiết
      // const postId = response.data?._id || response.data?.id;
      // if (postId) router.push(`/post/${postId}`);
    } catch (error) {
      console.error("Submit error:", error);
      const errorMessage =
        error.response?.data?.message || error.message || "Lỗi đăng bài";
      setUploadError(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const openFromSidebar = () => handlePickFile();
    window.addEventListener("open-upload-picker", openFromSidebar);
    return () => {
      window.removeEventListener("open-upload-picker", openFromSidebar);
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  // Nếu chưa chọn file, hiển thị màn hình picker
  if (selectedFiles.length === 0) {
    return (
      <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
        <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
          <a
            href={user?.id ? `/profile/${user.id}` : "/login"}
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all"
          >
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
              <img
                src={
                  user?.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${
                    user?.username || "user"
                  }`
                }
                alt={user?.display_name || "Hồ sơ"}
                className="w-full h-full object-cover"
              />
            </div>
          </a>
        </header>

        <main className="mt-8 px-6 lg:px-10 max-w-7xl mx-auto pb-10">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[600px] flex flex-col p-8">
            <div
              ref={dropZoneRef}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl bg-white shadow-[0_10px_40px_-24px_rgba(0,0,0,0.3)] transition-colors ${
                isDragging ? "border-[#FE2C55] bg-pink-50" : "border-[#a4c7ff]"
              }`}
            >
              <div className="flex flex-col items-center justify-center text-center py-16 px-6 gap-5 min-h-[360px]">
                <div className="w-16 h-16 rounded-2xl border border-gray-200 flex items-center justify-center text-gray-700">
                  <UploadCloud size={34} />
                </div>
                <div className="flex flex-col gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    {isDragging
                      ? "Thả file tại đây"
                      : "Chọn video hoặc ảnh để tải lên"}
                  </h1>
                  <p className="text-sm text-gray-500">
                    Hoặc kéo thả file vào đây
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Video: 1 file | Ảnh: tối đa 5 ảnh
                  </p>
                </div>
                <button
                  onClick={handlePickFile}
                  className="mt-2 px-6 py-3 bg-[#FE2C55] hover:bg-[#FE2C55]/90 text-white font-semibold rounded-md transition-all shadow-sm"
                >
                  Chọn file
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="video/*,image/*"
                  multiple
                  onChange={handleFileInputChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
              {guideItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-1 text-gray-900">
                      <Icon size={30} />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-gray-900">
                        {item.title}
                      </p>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Màn hình form upload
  return (
    <div className="w-full bg-white min-h-screen font-sans">
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
        <a
          href={user?.id ? `/profile/${user.id}` : "/login"}
          className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all"
        >
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
            <img
              src={
                user?.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${
                  user?.username || "user"
                }`
              }
              alt={user?.display_name || "Hồ sơ"}
              className="w-full h-full object-cover"
            />
          </div>
        </a>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-6">
        {/* File info header */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center flex-shrink-0">
              <Check className="text-green-600" size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p
                  className="font-semibold text-gray-900 truncate"
                  title={selectedFiles[0].name}
                >
                  {selectedFiles[0].name}
                </p>
                <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded flex-shrink-0">
                  {videoResolution || (fileType === "image" ? "Image" : "720P")}
                </span>
              </div>
              <p className="text-sm text-green-600">
                Đã tải lên ({(selectedFiles[0].size / (1024 * 1024)).toFixed(2)}
                MB)
              </p>
            </div>
          </div>
          <button
            onClick={handleReplaceFile}
            disabled={isUploading}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 border border-gray-300"
          >
            <RefreshCw size={16} />
            Thay thế
          </button>
        </div>

        {/* Upload progress */}
        {isUploading && uploadProgress < 100 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Đang tải lên...
              </span>
              <span className="text-sm font-medium text-blue-600">
                {uploadProgress}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {uploadError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <X className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">Lỗi</p>
              <p className="text-sm text-red-700">{uploadError}</p>
            </div>
          </div>
        )}

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chi tiết */}
            <div className="border border-gray-300 rounded-lg p-6">
              <h2 className="text-base font-bold text-gray-900 mb-4">
                Chi tiết
              </h2>

              <div className="space-y-5">
                {/* Tiêu đề */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Tiêu đề
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Giảng sinh với deadline"
                    maxLength={150}
                    className="w-full px-3 py-2.5 bg-gray-100 border-0 rounded focus:outline-none focus:ring-2 focus:ring-gray-300 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1.5 text-right">
                    {formData.title.length}/150
                  </p>
                </div>

                {/* Mô tả */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Nhập mô tả (không bắt buộc)"
                    maxLength={4000}
                    rows={4}
                    className="w-full px-3 py-2.5 bg-gray-100 border-0 rounded focus:outline-none focus:ring-2 focus:ring-gray-300 resize-none text-sm"
                  />
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex gap-3 text-gray-600">
                      <button
                        type="button"
                        className="text-xs hover:text-gray-900"
                      >
                        # Hashtag
                      </button>
                      <button
                        type="button"
                        className="text-xs hover:text-gray-900"
                      >
                        @ Nhắc đến
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">
                      {formData.description.length}/4000
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cài đặt */}
            <div className="border border-gray-300 rounded-lg p-6">
              <h2 className="text-base font-bold text-gray-900 mb-4">
                Cài đặt
              </h2>

              <div className="space-y-5">
                {/* Thời điểm đăng */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-3">
                    Thời điểm đăng
                  </label>
                  <div className="space-y-3">
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="schedule"
                          value="now"
                          checked={formData.schedule === "now"}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              schedule: e.target.value,
                            }))
                          }
                          className="w-4 h-4 text-[#FE2C55] focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-sm text-gray-700">Bây giờ</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="schedule"
                          value="schedule"
                          checked={formData.schedule === "schedule"}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              schedule: e.target.value,
                            }))
                          }
                          className="w-4 h-4 text-[#FE2C55] focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-sm text-gray-700">Lên lịch</span>
                      </label>
                    </div>

                    {/* Date/Time picker khi chọn lên lịch */}
                    {formData.schedule === "schedule" && (
                      <div className="grid grid-cols-2 gap-3 pl-6">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Ngày
                          </label>
                          <input
                            type="date"
                            value={scheduleDate}
                            onChange={(e) => setScheduleDate(e.target.value)}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full px-3 py-2 bg-gray-100 border-0 rounded focus:outline-none focus:ring-2 focus:ring-gray-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            Giờ
                          </label>
                          <input
                            type="time"
                            value={scheduleTime}
                            onChange={(e) => setScheduleTime(e.target.value)}
                            className="w-full px-3 py-2 bg-gray-100 border-0 rounded focus:outline-none focus:ring-2 focus:ring-gray-300 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Ai có thể xem */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Ai có thể xem video này
                  </label>
                  <select
                    value={formData.privacy}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        privacy: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 bg-gray-100 border-0 rounded focus:outline-none focus:ring-2 focus:ring-gray-300 text-sm appearance-none cursor-pointer"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: "right 0.5rem center",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "1.5em 1.5em",
                    }}
                  >
                    <option value="public">Công khai</option>
                    <option value="followers">Followers</option>
                    <option value="private">Riêng tư</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Preview */}
          <div className="lg:col-span-1">
            <div className="border border-gray-300 rounded-lg p-6 sticky top-24">
              <h2 className="text-base font-bold text-gray-900 mb-4">
                {fileType === "video"
                  ? "Video"
                  : `Ảnh bìa (${selectedFiles.length})`}
              </h2>

              {/* Preview */}
              <div className="space-y-3">
                {fileType === "video" ? (
                  <div className="space-y-3">
                    <div className="aspect-[9/16] bg-black rounded-lg overflow-hidden">
                      <video
                        ref={videoRef}
                        src={previews[0]}
                        onLoadedMetadata={handleVideoMetadata}
                        controls
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {videoDuration > MAX_DURATION && (
                      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                        <p className="text-xs font-semibold text-yellow-800 mb-1">
                          Video quá dài ({Math.floor(videoDuration / 60)}:
                          {Math.floor(videoDuration % 60)
                            .toString()
                            .padStart(2, "0")}
                          )
                        </p>
                        <p className="text-xs text-yellow-700 mb-2">
                          Vui lòng cắt video xuống dưới {MAX_DURATION / 60} phút
                        </p>
                        <button
                          onClick={handleTrimVideo}
                          className="w-full py-2 px-3 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1"
                        >
                          <Scissors size={14} />
                          Cắt video ngay
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      {previews.map((preview, idx) => (
                        <div
                          key={idx}
                          className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative group"
                        >
                          <img
                            src={preview}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && selectedFiles.length > 1 && (
                            <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                              Ảnh bìa
                            </div>
                          )}
                          <button
                            onClick={() => handleRemoveImage(idx)}
                            disabled={isUploading}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                            title="Xóa ảnh này"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    {selectedFiles.length > MAX_IMAGES && (
                      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                        <p className="text-xs font-semibold text-yellow-800 mb-1">
                          Quá nhiều ảnh ({selectedFiles.length}/{MAX_IMAGES})
                        </p>
                        <p className="text-xs text-yellow-700">
                          Vui lòng xóa {selectedFiles.length - MAX_IMAGES} ảnh
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <p className="text-sm text-gray-600 mt-4 mb-3">
                {fileType === "video" ? "Video" : "Ảnh"}
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons - Fixed bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 z-10">
          <div className="max-w-[1200px] mx-auto px-6 flex justify-center gap-3">
            <button
              onClick={handleCancel}
              disabled={isUploading}
              className="px-10 py-2.5 bg-gray-200 text-gray-700 text-sm font-semibold rounded hover:bg-gray-300 transition-colors disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleSubmit}
              disabled={
                isUploading ||
                !formData.title.trim() ||
                !!uploadError ||
                validationWarnings.length > 0
              }
              className="px-10 py-2.5 bg-[#FE2C55] text-white text-sm font-semibold rounded hover:bg-[#FE2C55]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              title={
                validationWarnings.length > 0
                  ? "Vui lòng xử lý cảnh báo trước khi đăng"
                  : ""
              }
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Đang xử lý...
                </>
              ) : (
                "Đăng"
              )}
            </button>
          </div>
        </div>

        {/* Spacer for fixed buttons */}
        <div className="h-20"></div>
      </main>

      {/* Video Trimmer Overlay */}
      {showTrimmer && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Cắt video</h2>
                <button
                  onClick={() => setShowTrimmer(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Video Preview */}
              <div className="mb-6">
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    src={previews[0]}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Timeline */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">
                    Chọn phần cắt
                  </span>
                  <span className="text-sm text-gray-600">
                    Thời lượng: {formatTime(trimEnd - trimStart)}
                  </span>
                </div>

                {/* Start Time Slider */}
                <div className="mb-4">
                  <label className="block text-xs text-gray-600 mb-2">
                    Bắt đầu: {formatTime(trimStart)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max={videoDuration}
                    step="0.1"
                    value={trimStart}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (val < trimEnd - 1) {
                        setTrimStart(val);
                      }
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FE2C55]"
                  />
                </div>

                {/* End Time Slider */}
                <div className="mb-4">
                  <label className="block text-xs text-gray-600 mb-2">
                    Kết thúc: {formatTime(trimEnd)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max={videoDuration}
                    step="0.1"
                    value={trimEnd}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (val > trimStart + 1) {
                        setTrimEnd(val);
                      }
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FE2C55]"
                  />
                </div>

                {/* Visual Timeline */}
                <div className="relative h-16 bg-gray-200 rounded-lg overflow-hidden">
                  {/* Selected range highlight */}
                  <div
                    className="absolute top-0 bottom-0 bg-[#FE2C55]/30 border-x-2 border-[#FE2C55]"
                    style={{
                      left: `${(trimStart / videoDuration) * 100}%`,
                      right: `${
                        ((videoDuration - trimEnd) / videoDuration) * 100
                      }%`,
                    }}
                  />

                  {/* Time markers */}
                  <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-gray-600">
                    <span>0:00</span>
                    <span>{formatTime(videoDuration)}</span>
                  </div>
                </div>

                {/* Info */}
                {trimEnd - trimStart > MAX_DURATION && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-xs text-red-700">
                      ⚠️ Phần cắt vẫn dài hơn {MAX_DURATION / 60} phút. Vui lòng
                      chọn khoảng thời gian ngắn hơn.
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowTrimmer(false)}
                  disabled={isUploading}
                  className="px-6 py-2.5 bg-gray-200 text-gray-700 text-sm font-semibold rounded hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Hủy
                </button>
                <button
                  onClick={handleApplyTrim}
                  disabled={
                    isUploading ||
                    trimEnd - trimStart > MAX_DURATION ||
                    trimEnd - trimStart < 1
                  }
                  className="px-6 py-2.5 bg-[#FE2C55] text-white text-sm font-semibold rounded hover:bg-[#FE2C55]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Đang cắt video...
                    </>
                  ) : (
                    <>
                      <Scissors size={16} />
                      Áp dụng
                    </>
                  )}
                </button>
              </div>

              {/* Note */}
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-700">
                  💡 <strong>Lưu ý:</strong> Đây là tính năng xem trước. Video
                  thực tế sẽ được cắt khi bạn đăng bài.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
