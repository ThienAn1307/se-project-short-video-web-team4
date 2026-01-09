"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import VideoCard from "../../components/video/VideoCard";
import { useAuth } from "../../context/AuthContext";
import { useFollow } from "../../context/FollowContext";
import { videoService } from "../../services/videoService";
import { userService } from "../../services/userService";
import { interactionService } from "../../services/interactionService";

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);
  const userCacheRef = useRef({}); // Cache thông tin user (dùng ref để tránh re-render)
  const { isLoggedIn, user } = useAuth();
  const { setUserFollowStatus } = useFollow();

  // Helper function to fetch user info with cache
  const fetchUserInfo = async (userId) => {
    // Kiểm tra userId hợp lệ
    if (!userId) {
      console.warn("No userId provided");
      return {
        username: "unknown",
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=unknown`,
        display_name: "Unknown User",
      };
    }

    // Kiểm tra cache
    if (userCacheRef.current[userId]) {
      console.log(`User ${userId} found in cache`);
      return userCacheRef.current[userId];
    }

    try {
      const response = await userService.getUserProfile(userId);

      // userService.getUserProfile trả về response.data từ axios
      // Backend trả về { success: true, data: user }
      const userData = response?.data || response;

      // Lưu vào cache
      userCacheRef.current[userId] = userData;
      return userData;
    } catch (error) {
      // Chỉ log warning thay vì error vì đây là trường hợp expected (user không tồn tại)
      const status = error?.response?.status;
      if (status === 404 || status === 403 || status === 500) {
        console.warn(
          `User ${userId} not found or inaccessible (${status}), using fallback avatar`
        );
      } else {
        console.error(
          `Unexpected error fetching user ${userId}:`,
          error?.message
        );
      }

      // Trả về fallback data - không throw error
      const fallbackData = {
        username: `user_${userId}`,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
        display_name: `User ${userId}`,
      };
      // Lưu fallback vào cache để không gọi lại API cho user không tồn tại
      userCacheRef.current[userId] = fallbackData;
      return fallbackData;
    }
  };
  const lastVideoRef = useRef(null); // Ref cho video cuối cùng

  // Helper function to check if URL is a video
  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = [".mp4", ".webm", ".mov", ".avi", ".mkv"];
    const lowerUrl = url.toLowerCase();
    // Check if URL contains video-related paths or extensions
    return (
      videoExtensions.some((ext) => lowerUrl.includes(ext)) ||
      lowerUrl.includes("/video/") ||
      (lowerUrl.includes("cloudinary.com") && !lowerUrl.includes("/image/"))
    );
  };

  // Map dữ liệu từ backend (async để fetch user info)
  const mapVideoData = async (v) => {
    // Check if this is Photo Mode (has images array)
    const isPhotoMode =
      v.images && Array.isArray(v.images) && v.images.length > 0;

    // Validate video URL - ensure it's actually a video, not an image
    let videoUrl = v.video_url;
    let thumbnailUrl = v.thumbnail_url;

    // Photo Mode: Skip video URL validation if we have images
    if (!isPhotoMode) {
      // Video Mode: Need valid video URL
      if (!videoUrl) {
        console.error("No video_url field for video:", v._id);
        return null;
      }

      // If video_url looks like an image URL, try to fix it
      if (!isVideoUrl(videoUrl)) {
        console.warn(
          "Invalid video URL detected (looks like image):",
          videoUrl
        );
        // Try to swap if thumbnail looks like video
        if (thumbnailUrl && isVideoUrl(thumbnailUrl)) {
          console.log("Swapping video and thumbnail URLs");
          [videoUrl, thumbnailUrl] = [thumbnailUrl, videoUrl];
        } else {
          // Check if this is actually a valid video URL that our validator is rejecting
          // Some Cloudinary URLs might not match our pattern
          console.warn(
            "Video URL validation failed, but will try to use it anyway:",
            videoUrl
          );
          // Don't skip - let the browser try to load it
        }
      }
    } else {
      console.log(
        "Photo Mode detected for:",
        v._id,
        "images count:",
        v.images.length
      );
    }

    // Fetch thông tin user thực
    const userInfo = await fetchUserInfo(v.user_id);

    // Backend đã enrich data với is_liked, is_following, và is_saved (nếu user đã login)
    // Không cần gọi API check riêng nữa
    const isLiked = v.is_liked || false;
    const isFollowing = v.is_following || false;
    const isSaved = v.is_saved || false;

    return {
      id: v._id,
      userId: v.user_id,
      username: userInfo.username || `user_${v.user_id}`,
      avatarUrl:
        userInfo.avatar_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${v.user_id}`,
      displayName:
        userInfo.display_name || userInfo.username || `User ${v.user_id}`,
      title: v.title || "",
      caption: v.description || "",
      videoUrl: videoUrl || "", // Empty for Photo Mode
      imageUrl:
        thumbnailUrl ||
        (isPhotoMode && v.images[0]?.url) ||
        "https://via.placeholder.com/400x600?text=No+Thumbnail",
      images: v.images || [], // Thêm mảng ảnh cho Photo Mode
      music: v.music
        ? `${v.music.title} - ${v.music.artist}`
        : "Original Sound",
      likes: v.likes_count || 0,
      comments: v.comments_count || 0,
      shares: v.shares_count || 0,
      saves_count: v.saves_count || 0,
      isLiked: isLiked,
      isSaved: isSaved,
      isFollowing: isFollowing,
    };
  };

  // Load videos ban đầu
  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const data = await videoService.getFeed(1);

        // Debug logging
        console.log("🔍 Feed API Response:", data);
        if (data && data.data && data.data.length > 0) {
          console.log("🔍 First video is_liked:", data.data[0].is_liked);
          console.log(
            "🔍 First video is_following:",
            data.data[0].is_following
          );
          console.log("🔍 First video is_saved:", data.data[0].is_saved);
        }

        if (data && data.data) {
          // Map video data với async (để fetch user info)
          const mappedPromises = data.data.map((v) => mapVideoData(v));
          const mappedResults = await Promise.all(mappedPromises);
          const mappedVideos = mappedResults.filter((v) => v !== null); // Filter out invalid videos

          // Sync follow status to context
          mappedVideos.forEach((video) => {
            if (video.userId && video.isFollowing !== undefined) {
              setUserFollowStatus(video.userId, video.isFollowing);
            }
          });

          // Debug mapped videos
          if (mappedVideos.length > 0) {
            console.log(
              "🔍 First mapped video isLiked:",
              mappedVideos[0].isLiked
            );
          }

          setVideos(mappedVideos);

          // Check nếu còn trang tiếp theo
          if (data.pagination) {
            setHasMore(data.pagination.page < data.pagination.pages);
          } else {
            setHasMore(mappedVideos.length >= 5); // Fallback nếu không có pagination
          }
        }
      } catch (error) {
        console.error("Error fetching initial videos:", error);
        // Set empty array để không crash UI
        setVideos([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  // Load more videos khi scroll đến cuối
  const loadMoreVideos = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await videoService.getFeed(nextPage);

      if (data && data.data && data.data.length > 0) {
        // Map video data với async (để fetch user info)
        const mappedPromises = data.data.map((v) => mapVideoData(v));
        const mappedResults = await Promise.all(mappedPromises);
        const mappedVideos = mappedResults.filter((v) => v !== null); // Filter out invalid videos

        // Sync follow status to context
        mappedVideos.forEach((video) => {
          if (video.userId && video.isFollowing !== undefined) {
            setUserFollowStatus(video.userId, video.isFollowing);
          }
        });

        // Filter out duplicates - chỉ thêm videos chưa có
        setVideos((prev) => {
          const existingIds = new Set(prev.map((v) => v.id));
          const newVideos = mappedVideos.filter((v) => !existingIds.has(v.id));
          return [...prev, ...newVideos];
        });

        setPage(nextPage);

        // Check nếu còn trang tiếp theo
        if (data.pagination) {
          const stillHasMore = data.pagination.page < data.pagination.pages;
          setHasMore(stillHasMore);
        } else {
          setHasMore(data.data.length >= 5);
        }
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more videos:", error);
    } finally {
      setLoadingMore(false);
    }
  }, [page, loadingMore, hasMore]);

  // Intersection Observer để detect khi đến video cuối cùng
  useEffect(() => {
    if (!hasMore || loadingMore || !lastVideoRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Khi video cuối cùng visible > 50%, load more
        if (entries[0].isIntersecting) {
          console.log("Last video is visible, loading more...");
          loadMoreVideos();
        }
      },
      {
        threshold: 0.5, // Trigger khi 50% video cuối visible
        rootMargin: "100px", // Bắt đầu load trước 100px
      }
    );

    observer.observe(lastVideoRef.current);

    return () => {
      if (lastVideoRef.current) {
        observer.unobserve(lastVideoRef.current);
      }
    };
  }, [videos.length, hasMore, loadingMore, loadMoreVideos]);

  return (
    <div className="w-full flex flex-col items-center">
      {loading && <div className="mt-20 text-gray-500">Đang tải video...</div>}

      {!loading && videos.length === 0 && (
        <div className="mt-20 text-gray-500">
          Chưa có video nào trên hệ thống.
        </div>
      )}

      {videos.map((video, index) => (
        <div
          key={video.id}
          ref={index === videos.length - 1 ? lastVideoRef : null}
          className="w-full h-full snap-start"
        >
          <VideoCard
            data={video}
            isCommentOpen={isCommentOpen}
            setIsCommentOpen={setIsCommentOpen}
            isGlobalMuted={isGlobalMuted}
            setIsGlobalMuted={setIsGlobalMuted}
            isLoggedIn={isLoggedIn}
            currentUser={
              user
                ? {
                    id: user.id,
                    username:
                      user.username || user.email?.split("@")[0] || "User",
                    avatarUrl:
                      user.avatar_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
                  }
                : null
            }
          />
        </div>
      ))}

      {/* Loading indicator ở cuối */}
      {loadingMore && (
        <div className="w-full h-24 flex justify-center items-center snap-start">
          <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
        </div>
      )}

      {/* End message */}
      {!loading && !loadingMore && !hasMore && videos.length > 0 && (
        <div className="w-full h-24 flex justify-center items-center snap-start">
          <p className="text-gray-400 text-sm">Đã hết video</p>
        </div>
      )}
    </div>
  );
}
