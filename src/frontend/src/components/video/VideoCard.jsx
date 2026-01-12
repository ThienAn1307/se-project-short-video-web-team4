"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { userService } from "../../services/userService";
import {
  Heart,
  MessageCircle,
  Bookmark,
  Music,
  Flag,
  Forward,
  Play,
  Volume2,
  VolumeX,
  X,
  Edit2,
  Trash2,
  Globe,
  Users,
  Lock,
} from "lucide-react";
import CommentSection from "./CommentSection";
import { videoService } from "../../services/videoService";
import { playlistService } from "../../services/playlistService";
import { interactionService } from "../../services/interactionService";
import { useComments } from "../../context/CommentsContext";
import { useFollow } from "../../context/FollowContext";
import ImageCarousel from "../ImageCarousel";
import ReportButton from "../report/ReportButton";

export default function VideoCard({
  data,
  isCommentOpen,
  setIsCommentOpen,
  isGlobalMuted,
  setIsGlobalMuted,
  isLoggedIn,
  currentUser,
  onLikeChange,
  onSaveChange,
}) {
  const router = useRouter();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const playPromiseRef = useRef(null);
  const seekTimeoutRef = useRef(null);
  const viewCountedRef = useRef(false); // Use ref to avoid closure issues
  const viewTimeoutRef = useRef(null); // Store timeout ID to cancel if user scrolls away
  const { getComments } = useComments();
  const {
    isFollowing: isFollowingFromContext,
    setUserFollowStatus,
    toggleFollow,
  } = useFollow();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOnScreen, setIsOnScreen] = useState(false);
  const [localLikes, setLocalLikes] = useState(data.likes || 0);
  const [isLiked, setIsLiked] = useState(data.isLiked || false);
  const [isSaved, setIsSaved] = useState(data.isSaved || false); // Use isSaved from backend
  const [localSaves, setLocalSaves] = useState(data.saves_count || 0);
  const [localShares, setLocalShares] = useState(
    data.shares_count || data.shares || 0
  );

  // Get follow status from context
  const isFollowing = isFollowingFromContext(data.userId);

  // Sync follow status from data to context on mount/update
  useEffect(() => {
    if (data.userId && data.isFollowing !== undefined) {
      setUserFollowStatus(data.userId, data.isFollowing);
    }
  }, [data.userId, data.isFollowing, setUserFollowStatus]);

  // Sync other state với props khi data thay đổi (sau reload page)
  useEffect(() => {
    setIsLiked(data.isLiked || false);
    setIsSaved(data.isSaved || false);
    setLocalLikes(data.likes);
    setLocalSaves(data.saves_count || 0);
    // Use data.comments first (from page mapping), fallback to data.comments_count
    const commentsCount =
      data.comments !== undefined ? data.comments : data.comments_count || 0;
    setLocalComments(commentsCount);
  }, [
    data.isLiked,
    data.isSaved,
    data.likes,
    data.saves_count,
    data.comments,
    data.comments_count,
    data.id,
  ]);

  // Initialize localComments from backend data instead of localStorage
  const initialCommentsCount =
    data.comments !== undefined ? data.comments : data.comments_count || 0;
  const [localComments, setLocalComments] = useState(initialCommentsCount);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(data.title || "");
  const [editCaption, setEditCaption] = useState(data.caption || "");
  const [editPrivacy, setEditPrivacy] = useState(data.privacy || "public");
  const [editCount, setEditCount] = useState(data.edit_count || 0);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Video progress state
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [videoLoadError, setVideoLoadError] = useState(false);

  // Validate if videoUrl is actually a video (not an image)
  const isValidVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = [".mp4", ".webm", ".mov", ".avi", ".mkv"];
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
    const lowerUrl = url.toLowerCase();

    // Check if it's clearly an image
    if (imageExtensions.some((ext) => lowerUrl.includes(ext))) {
      return false;
    }

    // Check if it's a video
    return (
      videoExtensions.some((ext) => lowerUrl.includes(ext)) ||
      lowerUrl.includes("/video/") ||
      (lowerUrl.includes("cloudinary.com") && !lowerUrl.includes("/image/"))
    );
  };

  const isVideo = !!data.videoUrl && isValidVideoUrl(data.videoUrl);

  const toggleComment = () => setIsCommentOpen(!isCommentOpen);
  const handleCommentCountChange = (newCount) => {
    setLocalComments(newCount);
  };

  // Reset edit form when modal opens
  useEffect(() => {
    if (isEditOpen) {
      setEditTitle(data.title || "");
      setEditCaption(data.caption || "");
      setEditPrivacy(data.privacy || "public");
      setEditCount(data.edit_count || 0);
    }
  }, [isEditOpen, data.title, data.caption, data.privacy, data.edit_count]);

  // Video seekbar handlers
  const handleTimeUpdate = () => {
    if (videoRef.current && !isDragging) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const seekBar = e.currentTarget;
    const rect = seekBar.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const newTime = pos * duration;

    if (!videoRef.current) return;

    // Clear timeout cũ nếu đang seek
    if (seekTimeoutRef.current) {
      clearTimeout(seekTimeoutRef.current);
    }

    const wasPlaying = !videoRef.current.paused;

    // Nếu đang play, pause ngay lập tức
    if (wasPlaying) {
      // Hủy play promise nếu có
      if (playPromiseRef.current) {
        playPromiseRef.current.catch(() => {});
        playPromiseRef.current = null;
      }
      videoRef.current.pause();
    }

    // Cập nhật time
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);

    // Chỉ play lại nếu video đang chạy trước khi seek
    if (wasPlaying) {
      seekTimeoutRef.current = setTimeout(() => {
        if (videoRef.current && !videoRef.current.paused === false) {
          playPromiseRef.current = videoRef.current.play();
          if (playPromiseRef.current) {
            playPromiseRef.current
              .then(() => {
                playPromiseRef.current = null;
                setIsPlaying(true);
              })
              .catch((err) => {
                console.log("Play after seek error:", err);
                playPromiseRef.current = null;
                setIsPlaying(false);
              });
          }
        }
      }, 200);
    }
  };

  const handleSeekStart = () => {
    setIsDragging(true);
  };

  const handleSeekEnd = () => {
    setIsDragging(false);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
  // Cleanup timeout khi unmount
  useEffect(() => {
    return () => {
      if (seekTimeoutRef.current) {
        clearTimeout(seekTimeoutRef.current);
      }
    };
  }, []);
  // --- LOGIC XỬ LÝ TƯƠNG TÁC (USER MODE) ---
  const handleLike = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push("/login");

    // Optimistic Update (Cập nhật giao diện trước cho mượt)
    const previousLiked = isLiked;
    const previousCount = localLikes;

    const newLikedState = !isLiked;
    const likeDelta = newLikedState ? 1 : -1;

    if (isLiked) {
      setLocalLikes((prev) => prev - 1);
      setIsLiked(false);
    } else {
      setLocalLikes((prev) => prev + 1);
      setIsLiked(true);
    }

    // Notify parent component about like change
    if (onLikeChange) {
      onLikeChange(data.id, likeDelta, newLikedState);
    }

    // Gọi API ngầm
    try {
      if (previousLiked) {
        await videoService.unlikeVideo(data.id);
      } else {
        await videoService.likeVideo(data.id);
      }
    } catch (error) {
      // Nếu lỗi thì revert lại giao diện cũ
      console.error("Lỗi like:", error);
      setIsLiked(previousLiked);
      setLocalLikes(previousCount);
      // Revert the parent component change too
      if (onLikeChange) {
        onLikeChange(data.id, -likeDelta, previousLiked);
      }
    }
  };

  // --- HÀM XỬ LÝ FOLLOW (ĐƠN GIẢN) ---
  const handleFollow = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push("/login");

    // Use context to toggle follow
    const targetUserId = data.userId;
    if (!targetUserId) {
      console.error("No userId found in video data");
      return;
    }

    try {
      const result = await toggleFollow(targetUserId);
    } catch (error) {
      console.error("Lỗi follow:", error);
    }
  };

  // --- HÀM XỬ LÝ SHARE (ĐƠN GIẢN) ---
  const handleShare = async (e) => {
    e.stopPropagation();

    if (!isLoggedIn) return router.push("/login");

    // Optimistic Update
    const previousCount = localShares;
    setLocalShares((prev) => prev + 1);

    // Tạo link web giống TikTok: domain/@username/video/id
    const webLink = `${window.location.origin}/${data.username}/video/${data.id}`;
    navigator.clipboard.writeText(webLink);

    // Thông báo nhỏ
    alert("Đã sao chép liên kết.");

    // Gọi API để lưu share count
    try {
      await interactionService.sharePost(data.id, "copy_link");
    } catch (error) {
      // Nếu lỗi thì revert lại
      console.error("Lỗi share:", error);
      setLocalShares(previousCount);
    }
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push("/login");

    // Save previous state for rollback on error
    const previousSaved = isSaved;
    const previousCount = localSaves;

    // Optimistic update
    const newSavedState = !isSaved;
    setIsSaved(newSavedState);
    setLocalSaves((prev) => {
      const newCount = newSavedState ? prev + 1 : prev - 1;
      return Math.max(0, newCount); // Chặn không cho âm
    });

    // Notify parent component about save change
    if (onSaveChange) {
      onSaveChange(data.id, newSavedState);
    }

    // Call API to save/unsave video
    try {
      await playlistService.toggleSaveVideo(data.id);
    } catch (error) {
      // Rollback on error
      console.error("Error toggling save:", error);
      setIsSaved(previousSaved);
      setLocalSaves(previousCount);
      // Revert the parent component change too
      if (onSaveChange) {
        onSaveChange(data.id, previousSaved);
      }
    }
  };

  // --- LOGIC XỬ LÝ CLICK THỦ CÔNG ---
  const handleGuestAction = (e) => {
    e.stopPropagation(); // Ngăn không cho click xuyên qua làm Play/Pause video
    router.push("/login");
  };

  const handleVideoPress = () => {
    if (!isVideo || !videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    setIsGlobalMuted(!isGlobalMuted);
  };

  // Reset viewCounted when video changes
  useEffect(() => {
    viewCountedRef.current = false;
    // Clear timeout khi component unmount hoặc video thay đổi
    return () => {
      if (viewTimeoutRef.current) {
        clearTimeout(viewTimeoutRef.current);
        viewTimeoutRef.current = null;
      }
    };
  }, [data.id]);

  // --- LOGIC NÂNG CAO: INTERSECTION OBSERVER ---
  // Tự động phát khi video lọt vào giữa màn hình (nhìn thấy > 80%)
  // Tự động dừng khi video trượt ra ngoài
  useEffect(() => {
    if (!containerRef.current) return;

    // Tăng threshold lên 0.8 (80%) để chỉ tính view khi post thực sự ở giữa màn hình
    const options = { root: null, rootMargin: "0px", threshold: 0.8 };

    // Capture videoId and title to avoid closure issues
    const videoId = data.id;
    const videoTitle = data.title;

    const handleIntersection = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Card đang hiện trên màn hình (>80%)
          setIsOnScreen(true);

          // Nếu là video thì tự động play
          if (isVideo && videoRef.current) {
            videoRef.current.currentTime = 0;
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
              playPromise
                .then(() => {
                  setIsPlaying(true);
                  // GỌI API TĂNG VIEW KHI VIDEO BẮT ĐẦU CHẠY - CHỈ MỘT LẦN
                  // Tăng lên 3s để đảm bảo user thực sự xem
                  if (!viewCountedRef.current) {
                    // Clear timeout cũ trước khi tạo timeout mới (tránh duplicate)
                    if (viewTimeoutRef.current) {
                      clearTimeout(viewTimeoutRef.current);
                    }
                    viewTimeoutRef.current = setTimeout(() => {
                      // Double check in case of race condition
                      if (viewCountedRef.current) return;
                      console.log(
                        "👁️ Incrementing view for video:",
                        videoId,
                        "Title:",
                        videoTitle?.substring(0, 30)
                      );
                      viewCountedRef.current = true; // Set immediately to prevent duplicate calls
                      videoService
                        .incrementView(videoId)
                        .then((result) => {
                          if (result) {
                            console.log(
                              "✅ View incremented successfully:",
                              videoId,
                              "Count:",
                              result.data?.views_count
                            );
                          } else {
                            console.warn(
                              "⚠️ View increment returned null:",
                              videoId
                            );
                          }
                        })
                        .catch((err) => {
                          console.error(
                            "❌ Error incrementing view:",
                            videoId,
                            err
                          );
                          // Reset on error so it can retry
                          viewCountedRef.current = false;
                        });
                      viewTimeoutRef.current = null; // Clear ref after execution
                    }, 3000); // Tăng từ 2s lên 3s
                  }
                })
                .catch(() => setIsPlaying(false));
            }
          } else {
            // Photo mode: tăng view sau 3s khi ảnh hiển thị trên màn hình
            if (!viewCountedRef.current) {
              // Clear timeout cũ trước khi tạo timeout mới (tránh duplicate)
              if (viewTimeoutRef.current) {
                clearTimeout(viewTimeoutRef.current);
              }
              viewTimeoutRef.current = setTimeout(() => {
                if (viewCountedRef.current) return;
                console.log(
                  "👁️📸 Incrementing view for photo post:",
                  videoId,
                  "Title:",
                  videoTitle?.substring(0, 30)
                );
                viewCountedRef.current = true;
                videoService
                  .incrementView(videoId)
                  .then((result) => {
                    if (result) {
                      console.log(
                        "✅ View incremented successfully for photo:",
                        videoId,
                        "Count:",
                        result.data?.views_count
                      );
                    } else {
                      console.warn(
                        "⚠️ View increment returned null for photo:",
                        videoId
                      );
                    }
                  })
                  .catch((err) => {
                    console.error(
                      "❌ Error incrementing view for photo:",
                      videoId,
                      err
                    );
                    viewCountedRef.current = false;
                  });
                viewTimeoutRef.current = null; // Clear ref after execution
              }, 3000); // 3s cho photo mode
            }
          }
        } else {
          // Card đã khuất khỏi màn hình
          setIsOnScreen(false);

          // HỦY TIMEOUT NẾU USER SCROLL QUA NHANH (chưa đủ 3s)
          if (viewTimeoutRef.current) {
            clearTimeout(viewTimeoutRef.current);
            viewTimeoutRef.current = null;
          }

          // Nếu là video thì pause
          if (isVideo && videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, options);

    // Quan sát container bao ngoài (div chứa cả video/ảnh)
    observer.observe(containerRef.current);

    return () => {
      if (containerRef.current) observer.unobserve(containerRef.current);
    };
  }, [isVideo, data.id]);

  // --- LOGIC LƯU LỊCH SỬ XEM (WATCH HISTORY) ---
  useEffect(() => {
    let historyTimer;

    // Điều kiện lưu:
    // 1. User đã đăng nhập và có data ID
    // 2. VÀ (Video đang phát HOẶC (Là ảnh và đang hiển thị trên màn hình))
    const isViewing = (isVideo && isPlaying) || (!isVideo && isOnScreen);

    if (isLoggedIn && data?.id && isViewing) {
      // Đợi 5 giây xem liên tục mới tính là "đã xem"
      historyTimer = setTimeout(() => {
        const typeLabel = isVideo ? "video" : "ảnh";

        if (userService.updateWatchHistory) {
          userService
            .updateWatchHistory(data.id, 0, 0)
            .then(() =>
              console.log(`✅ Đã lưu lịch sử xem ${typeLabel}: ${data.id}`)
            )
            .catch((err) => console.error("❌ Lỗi lưu lịch sử:", err));
        } else if (userService.addToWatchHistory) {
          userService
            .addToWatchHistory(data.id, 0, 0)
            .then(() =>
              console.log(`✅ Đã lưu lịch sử xem ${typeLabel}: ${data.id}`)
            )
            .catch((err) => console.error("❌ Lỗi lưu lịch sử:", err));
        }
      }, 5000);
    }

    return () => clearTimeout(historyTimer);
  }, [isPlaying, isOnScreen, isLoggedIn, isVideo, data?.id]);

  return (
    <div className="w-full h-full flex justify-center items-center bg-white relative border-b border-gray-100">
      <div
        className={`
          flex h-full w-full transition-all duration-300 ease-in-out items-center py-4 relative
          ${
            isCommentOpen
              ? "md:justify-between md:px-4 md:max-w-[1100px]"
              : "justify-center md:pr-0 xl:pr-32"
          } 
      `}
      >
        {/* --- KHUNG VIDEO --- */}
        <div
          ref={containerRef}
          className={`
                relative bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-100 transition-all duration-300 cursor-pointer group
                
                h-[calc(100vh-24px)] aspect-[9/16]

                ${
                  isCommentOpen
                    ? "md:max-h-[calc(100vh-40px)]"
                    : "max-h-[calc(100vh-40px)]"
                }
            `}
          onClick={handleVideoPress}
        >
          {isVideo ? (
            <>
              <video
                ref={videoRef}
                src={data.videoUrl}
                poster={data.imageUrl}
                className="w-full h-full object-contain"
                loop
                muted={isGlobalMuted}
                playsInline
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onError={(e) => {
                  console.error("Video load error:", data.videoUrl);
                  console.error("Video ID:", data.id);
                  console.error("Error details:", e.target.error);
                  setVideoLoadError(true);
                }}
              />

              {/* Video Load Error Message */}
              {videoLoadError && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                  <div className="text-center text-white px-4">
                    <p className="text-lg font-semibold mb-2">
                      Không thể tải video
                    </p>
                    <p className="text-sm text-gray-300">
                      Video này có thể đã bị xóa hoặc không khả dụng
                    </p>
                  </div>
                </div>
              )}

              {/* Icon Play (Chỉ hiện khi Pause và không có lỗi) */}
              {!isPlaying && !videoLoadError && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
                  <Play
                    size={60}
                    className="text-white/90 fill-white drop-shadow-lg"
                  />
                </div>
              )}

              {/* Nút Loa */}
              <button
                onClick={toggleMute}
                className="absolute top-8 right-4 z-50 p-2 bg-black/40 backdrop-blur-sm rounded-full text-white hover:bg-black/60 transition-all md:opacity-0 group-hover:md:opacity-100 duration-300"
              >
                {isGlobalMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
              </button>

              {/* Seekbar (Thanh tiến trình video) */}
              {duration > 0 && (
                <div className="absolute bottom-0 left-0 right-0 p-4 z-40 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2 text-white text-xs">
                    <span className="font-mono">{formatTime(currentTime)}</span>
                    <div
                      className="flex-1 h-1 bg-white/30 rounded-full cursor-pointer relative group/seek"
                      onClick={handleSeek}
                      onMouseDown={handleSeekStart}
                      onMouseUp={handleSeekEnd}
                    >
                      <div
                        className="h-full bg-[#FE2C55] rounded-full relative"
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover/seek:opacity-100 transition-opacity"></div>
                      </div>
                    </div>
                    <span className="font-mono">{formatTime(duration)}</span>
                  </div>
                </div>
              )}
            </>
          ) : data.images && data.images.length > 0 ? (
            // Photo Mode - Multiple images with carousel
            <ImageCarousel images={data.images} alt={data.title || "Photo"} />
          ) : data.imageUrl ? (
            // Single image fallback
            <div className="w-full h-full flex items-center justify-center bg-black overflow-hidden">
              <img
                src={data.imageUrl}
                alt="Content"
                className="object-contain opacity-100"
                style={{ maxWidth: "none", maxHeight: "none" }}
              />
            </div>
          ) : null}

          {/* Overlay Info */}
          <div className="absolute bottom-0 left-0 w-full pb-14 px-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white z-20 pointer-events-none">
            <div className="pointer-events-auto mb-2">
              <h3
                className="font-bold text-lg hover:underline cursor-pointer mb-1 shadow-black drop-shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  if (data.userId) {
                    router.push(`/profile/${data.userId}`);
                  }
                }}
              >
                @{data.username}
              </h3>
              {/* Title - Bold and larger */}
              {data.title && (
                <h4 className="font-bold text-base drop-shadow-md line-clamp-2 mb-1">
                  {data.title}
                </h4>
              )}
              {/* Caption/Description - Normal weight and smaller */}
              {data.caption && (
                <p className="text-sm font-normal line-clamp-2 mb-2 drop-shadow-md opacity-90">
                  {data.caption}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs font-bold opacity-90">
                <Music size={14} />
                <span className="truncate max-w-[200px]">{data.music}</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- CỘT NÚT TƯƠNG TÁC --- */}
        <div
          className={`
            flex flex-col gap-4 z-30 transition-all duration-300
            absolute right-2 bottom-20 
            md:static md:justify-end md:h-full md:pb-8 md:ml-6
        `}
        >
          {/* Avatar + Follow Button */}
          <div className="relative cursor-pointer group mb-2 transition-transform hover:scale-110">
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (data.userId) {
                  router.push(`/profile/${data.userId}`);
                }
              }}
              className="w-12 h-12 rounded-full border-2 border-white md:border-gray-200 overflow-hidden cursor-pointer"
            >
              <img
                src={data.avatarUrl}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Nút Follow/Following - Hiện cho guest và user đã đăng nhập (trừ video của chính mình) */}
            {data.userId &&
              (!currentUser ||
                String(currentUser.id) !== String(data.userId)) && (
                <div
                  onClick={handleFollow}
                  className={`
                      absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full p-1 w-6 h-6 
                      flex items-center justify-center text-white text-xs font-bold shadow-lg 
                      cursor-pointer transition-all duration-200 hover:scale-110
                      ${
                        isFollowing
                          ? "bg-white border-2 border-[#FE2C55]"
                          : "bg-[#FE2C55]"
                      }
                    `}
                >
                  {isFollowing ? (
                    <svg
                      className="w-3 h-3 text-[#FE2C55]"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-sm leading-none">+</span>
                  )}
                </div>
              )}
          </div>

          {/* Like Button */}
          <div onClick={handleLike}>
            <ActionButton
              // Nếu đã Like -> Tim màu đỏ, Icon đặc (fill)
              icon={
                <Heart
                  size={28}
                  className={isLiked ? "fill-[#FE2C55] text-[#FE2C55]" : ""}
                />
              }
              count={localLikes}
            />
          </div>

          {/* Comment Button */}
          <div onClick={toggleComment}>
            <ActionButton
              icon={
                <MessageCircle
                  size={28}
                  className={isCommentOpen ? "md:fill-black" : ""}
                />
              }
              count={localComments}
            />
          </div>

          {/* Save Button */}
          <div onClick={handleSave}>
            <ActionButton
              // Nếu đã Save -> Bookmark vàng/đỏ tùy ý
              icon={
                <Bookmark
                  size={28}
                  className={isSaved ? "fill-[#eab308] text-[#eab308]" : ""}
                />
              }
              count={localSaves}
            />
          </div>

          {/* Share: Bắt login */}
          <div onClick={handleShare}>
            <ActionButton
              // Nếu đã Share -> Tăng lượt và báo
              icon={<Forward size={30} />}
              count={localShares}
            />
          </div>

          {/* Report Button */}
          <ReportButton
            reportedType="video"
            reportedId={data.id}
            reportedTitle={data.title || `Video của @${data.username}`}
            variant="icon"
          />

          {/* Edit Button - Only show if current user owns this video */}
          {currentUser && String(currentUser.id) === String(data.userId) && (
            <div onClick={() => setIsEditOpen(true)}>
              <ActionButton
                icon={<Edit2 size={28} className="text-blue-500" />}
                label="Sửa"
              />
            </div>
          )}

          {/* Đĩa nhạc (Chỉ quay khi video đang PLAY) */}
          <div
            className={`
                w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mt-2 border-[5px] border-gray-800 overflow-hidden shadow-lg 
                ${isPlaying && isVideo ? "animate-spin-slow" : ""} 
             `}
          >
            <img
              src={data.avatarUrl}
              className="w-full h-full object-cover rounded-full p-1"
            />
          </div>
        </div>

        {/* --- BẢNG COMMENT --- */}
        {isCommentOpen && (
          <>
            {/* Backdrop - chỉ hiện trên mobile */}
            <div
              className="md:hidden fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsCommentOpen(false)}
            ></div>
            {/* Comment Section Container */}
            <div className="md:h-[calc(100vh-24px)] md:w-[350px] md:ml-4 fixed md:static bottom-0 left-0 right-0 md:right-auto h-[75vh] md:h-full rounded-t-3xl md:rounded-none overflow-hidden transition-all duration-300 z-50 md:z-auto">
              <CommentSection
                onClose={() => setIsCommentOpen(false)}
                isLoggedIn={isLoggedIn}
                videoId={data.id}
                currentUser={currentUser}
                onCommentCountChange={handleCommentCountChange}
              />
            </div>
          </>
        )}
      </div>

      {/* --- MODAL EDIT VIDEO --- */}
      {isEditOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-2xl relative">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg">Chỉnh sửa video</h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* General info about edit limit */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
                ℹ️ Bạn chỉ được phép chỉnh sửa tiêu đề và mô tả tối đa 3 lần.
                Quyền riêng tư có thể thay đổi không giới hạn.
              </div>

              {/* Edit count warning */}
              {editCount >= 3 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 font-semibold">
                  ⚠️ Bạn đã hết lượt chỉnh sửa tiêu đề và mô tả (3/3 lần)
                </div>
              )}
              {editCount > 0 && editCount < 3 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-700">
                  Số lần đã chỉnh sửa: {editCount}/3 lần
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Tiêu đề{" "}
                  {editCount >= 3 && (
                    <span className="text-red-500 text-xs font-bold ml-1">
                      🔒 Đã khóa
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => {
                    if (editCount < 3) {
                      setEditTitle(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (editCount >= 3) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    if (editCount >= 3) {
                      e.preventDefault();
                    }
                  }}
                  disabled={editCount >= 3}
                  readOnly={editCount >= 3}
                  style={
                    editCount >= 3
                      ? { userSelect: "none", pointerEvents: "none" }
                      : {}
                  }
                  className={`w-full px-3 py-2 border rounded-lg outline-none transition-all disabled:opacity-60 ${
                    editCount >= 3
                      ? "bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed"
                      : "border-gray-300 focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent"
                  }`}
                  placeholder={
                    editCount >= 3
                      ? "Đã hết lượt chỉnh sửa"
                      : "Nhập tiêu đề video..."
                  }
                  maxLength={150}
                />
                <div className="text-xs text-gray-500 mt-1 text-right">
                  {editTitle.length}/150
                </div>
              </div>

              {/* Caption/Description */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Mô tả{" "}
                  {editCount >= 3 && (
                    <span className="text-red-500 text-xs font-bold ml-1">
                      🔒 Đã khóa
                    </span>
                  )}
                </label>
                <textarea
                  value={editCaption}
                  onChange={(e) => {
                    if (editCount < 3) {
                      setEditCaption(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (editCount >= 3) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    if (editCount >= 3) {
                      e.preventDefault();
                    }
                  }}
                  disabled={editCount >= 3}
                  readOnly={editCount >= 3}
                  style={
                    editCount >= 3
                      ? { userSelect: "none", pointerEvents: "none" }
                      : {}
                  }
                  className={`w-full px-3 py-2 border rounded-lg outline-none resize-none transition-all disabled:opacity-60 ${
                    editCount >= 3
                      ? "bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed"
                      : "border-gray-300 focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent"
                  }`}
                  placeholder={
                    editCount >= 3
                      ? "Đã hết lượt chỉnh sửa"
                      : "Nhập mô tả video..."
                  }
                  rows={4}
                  maxLength={500}
                />
                <div className="text-xs text-gray-500 mt-1 text-right">
                  {editCaption.length}/500
                </div>
              </div>

              {/* Privacy */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Quyền riêng tư
                </label>
                <div className="space-y-2">
                  <div
                    onClick={() => setEditPrivacy("public")}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      editPrivacy === "public"
                        ? "border-[#FE2C55] bg-red-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Globe
                      size={20}
                      className={
                        editPrivacy === "public"
                          ? "text-[#FE2C55]"
                          : "text-gray-600"
                      }
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">Công khai</div>
                      <div className="text-xs text-gray-500">
                        Mọi người đều có thể xem
                      </div>
                    </div>
                    {editPrivacy === "public" && (
                      <div className="w-4 h-4 rounded-full bg-[#FE2C55]"></div>
                    )}
                  </div>

                  <div
                    onClick={() => setEditPrivacy("followers")}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      editPrivacy === "followers"
                        ? "border-[#FE2C55] bg-red-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Users
                      size={20}
                      className={
                        editPrivacy === "followers"
                          ? "text-[#FE2C55]"
                          : "text-gray-600"
                      }
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">Bạn bè</div>
                      <div className="text-xs text-gray-500">
                        Chỉ người theo dõi xem được
                      </div>
                    </div>
                    {editPrivacy === "followers" && (
                      <div className="w-4 h-4 rounded-full bg-[#FE2C55]"></div>
                    )}
                  </div>

                  <div
                    onClick={() => setEditPrivacy("private")}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      editPrivacy === "private"
                        ? "border-[#FE2C55] bg-red-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Lock
                      size={20}
                      className={
                        editPrivacy === "private"
                          ? "text-[#FE2C55]"
                          : "text-gray-600"
                      }
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">Riêng tư</div>
                      <div className="text-xs text-gray-500">
                        Chỉ mình bạn xem được
                      </div>
                    </div>
                    {editPrivacy === "private" && (
                      <div className="w-4 h-4 rounded-full bg-[#FE2C55]"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={() => setIsEditOpen(false)}
                className="flex-1 py-2 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-all"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  if (isSaving) return;
                  setIsSaving(true);
                  try {
                    // Check if title or caption changed
                    const titleChanged = editTitle !== (data.title || "");
                    const captionChanged = editCaption !== (data.caption || "");
                    const privacyChanged =
                      editPrivacy !== (data.privacy || "public");

                    // Check if user is trying to edit title/caption but has no quota left
                    if ((titleChanged || captionChanged) && editCount >= 3) {
                      alert(
                        "⚠️ Bạn đã hết lượt chỉnh sửa tiêu đề và mô tả (3/3 lần). Chỉ có thể thay đổi quyền riêng tư."
                      );
                      setIsSaving(false);
                      return;
                    }

                    // Prepare update data
                    const updateData = {};

                    // Privacy can always be changed (doesn't count toward edit limit)
                    if (privacyChanged) {
                      updateData.privacy = editPrivacy;
                    }

                    // Only include title and caption if changed AND user still has edit quota
                    if (editCount < 3) {
                      if (titleChanged) {
                        updateData.title = editTitle;
                      }
                      if (captionChanged) {
                        updateData.description = editCaption;
                      }
                    }

                    // If nothing changed, don't call API
                    if (Object.keys(updateData).length === 0) {
                      alert("ℹ️ Không có thay đổi nào để lưu.");
                      setIsSaving(false);
                      return;
                    }

                    // Call API
                    const result = await videoService.updateVideo(
                      data.id,
                      updateData
                    );

                    if (result.data) {
                      alert("✅ Cập nhật video thành công!");
                      setIsEditOpen(false);

                      // Reload page to reflect changes
                      window.location.reload();
                    }
                  } catch (error) {
                    console.error("Error saving:", error);
                    alert(
                      `❌ ${error.message || "Có lỗi xảy ra khi lưu thay đổi"}`
                    );
                  } finally {
                    setIsSaving(false);
                  }
                }}
                disabled={isSaving}
                className="flex-1 py-2 rounded-lg font-semibold text-white bg-[#FE2C55] hover:bg-[#e62a4d] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DELETE VIDEO --- */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden shadow-2xl relative">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg text-red-600">Xóa video</h3>
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} className="text-red-600" />
              </div>
              <p className="text-gray-800 font-semibold mb-2">
                Bạn có chắc chắn muốn xóa video này?
              </p>
              <p className="text-sm text-gray-500">
                Hành động này không thể hoàn tác. Video sẽ bị xóa vĩnh viễn.
              </p>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={() => setIsDeleteOpen(false)}
                disabled={isDeleting}
                className="flex-1 py-2 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-all disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  if (isDeleting) return;
                  setIsDeleting(true);
                  try {
                    // Call API to delete video
                    await videoService.deleteVideo(data.id);

                    alert("✅ Video đã được xóa thành công!");
                    setIsDeleteOpen(false);

                    // Reload page to reflect changes
                    window.location.reload();
                  } catch (error) {
                    console.error("Error deleting:", error);
                    alert(
                      `❌ ${error.message || "Có lỗi xảy ra khi xóa video"}`
                    );
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                disabled={isDeleting}
                className="flex-1 py-2 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({ icon, count }) {
  const formatNumber = (num) => {
    if (!num) return "";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer group">
      <div
        className={`
        w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-sm
        bg-black/40 text-white backdrop-blur-sm
        md:bg-gray-200 md:text-black md:hover:bg-gray-300
      `}
      >
        {icon}
      </div>
      {count && (
        <span className="text-xs font-bold text-white md:text-gray-800 drop-shadow-md md:drop-shadow-none">
          {formatNumber(count)}
        </span>
      )}
    </div>
  );
}
