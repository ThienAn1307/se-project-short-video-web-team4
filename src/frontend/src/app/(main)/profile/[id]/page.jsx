"use client";
import { useMemo, useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  Bookmark,
  Heart,
  Settings,
  Share2,
  PlayCircle,
  ArrowLeft,
  ListVideo,
  UserPlus,
  UserCheck,
  Pencil,
  MessageCircle,
  UserMinus,
} from "lucide-react";
import VideoCard from "../../../../components/video/VideoCard";
import FollowListModal from "../../../../components/profile/FollowListModal";
import ReportButton from "../../../../components/report/ReportButton";
import { userService } from "../../../../services/userService";
import { interactionService } from "../../../../services/interactionService";
import { postService } from "../../../../services/postService";
import { messageService } from "../../../../services/messageService";
import { useAuth } from "../../../../context/AuthContext";
import { useFollow } from "../../../../context/FollowContext";

const tabs = [
  { key: "videos", label: "Video", icon: LayoutGrid },
  { key: "liked", label: "Đã thích", icon: Heart },
  { key: "playlists", label: "Playlists", icon: ListVideo },
];

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const { user: currentUser } = useAuth();
  const {
    isFollowing: isFollowingFromContext,
    setUserFollowStatus,
    toggleFollow,
  } = useFollow();

  const [activeTab, setActiveTab] = useState("videos");
  const [sortKey, setSortKey] = useState("trending");
  const [profileData, setProfileData] = useState(null);
  const [userVideos, setUserVideos] = useState([]);
  const [likedVideos, setLikedVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);

  // Handle like change from VideoCard
  const handleLikeChange = (videoId, delta, isLiked) => {
    // Update total likes count
    setTotalLikes((prev) => Math.max(0, prev + delta));

    // Trigger refetch of liked videos to reflect changes immediately
    // This ensures liked tab is always up-to-date
    setLikedVideosRefreshTrigger((prev) => prev + 1);
  };

  // Handle save change from VideoCard
  const handleSaveChange = (videoId, isSaved) => {
    // Trigger refetch of saved videos to reflect changes immediately
    setSavedVideosRefreshTrigger((prev) => prev + 1);
  };

  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const [openCommentVideoId, setOpenCommentVideoId] = useState(null);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [followModalType, setFollowModalType] = useState("followers"); // "followers" or "following"
  const [likedVideosRefreshTrigger, setLikedVideosRefreshTrigger] = useState(0);
  const [savedVideosRefreshTrigger, setSavedVideosRefreshTrigger] = useState(0);

  const DEFAULT_PROFILE_ID = "concudautrencanhcay";
  const profileId = Array.isArray(params?.id)
    ? params?.id[0]
    : params?.id || DEFAULT_PROFILE_ID;

  const viewMode = searchParams.get("view"); // "feed" khi mở như home feed
  const feedType = searchParams.get("type") || activeTab;
  const refreshParam = searchParams.get("refresh"); // Trigger refresh after upload
  const startIndex = parseInt(searchParams.get("index") || "0"); // Index của video được click

  // Check if viewing own profile - compare with both ID and username
  const isOwnProfile = useMemo(() => {
    if (!currentUser) return false;

    // Compare numeric ID if profileId is numeric
    const numericProfileId = parseInt(profileId);
    if (!isNaN(numericProfileId) && currentUser.id === numericProfileId) {
      return true;
    }

    // Compare username if profileId is string
    if (currentUser.username === profileId) {
      return true;
    }

    return false;
  }, [currentUser, profileId]);

  // Get follow status from context - try numeric ID first
  const numericProfileId = parseInt(profileId);
  const isFollowing = !isNaN(numericProfileId)
    ? isFollowingFromContext(numericProfileId)
    : false;

  // Fetch user profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setProfileError(null);

        // Backend accepts both numeric ID and username
        const response = await userService.getUserProfile(profileId);
        setProfileData(response.data);

        // Get the numeric user_id from response for API calls
        const userId = response.data.user_id;

        // Get followers count
        const followersRes = await userService.getFollowers(userId, {
          limit: 1,
        });
        setFollowersCount(followersRes.total || 0);

        // Get following count
        const followingRes = await userService.getFollowing(userId, {
          limit: 1,
        });
        setFollowingCount(followingRes.total || 0);

        // Check if current user is following this profile
        if (currentUser && currentUser.id !== userId) {
          // Check API to get actual follow status
          try {
            const followStatus = await interactionService.checkFollowStatus(
              userId
            );
            // Backend returns { success: true, data: { isFollowing: true/false } }
            // axiosClient already unwraps to response.data, so we get the outer object
            const isFollowingUser =
              followStatus?.data?.isFollowing ||
              followStatus?.isFollowing ||
              false;
            // console.log(
            //   "🔍 Profile - Follow status from API:",
            //   isFollowingUser,
            //   "Full response:",
            //   followStatus
            // );
            setUserFollowStatus(userId, isFollowingUser);
          } catch (error) {
            console.error("Error checking follow status:", error);
            // Default to false if error
            setUserFollowStatus(userId, false);
          }

          // Check block status
          try {
            const blockStatus = await userService.checkBlockStatus(userId);
            const isBlockedUser =
              blockStatus?.data?.isBlocked || blockStatus?.isBlocked || false;
            setIsBlocked(isBlockedUser);
          } catch (error) {
            console.error("Error checking block status:", error);
            setIsBlocked(false);
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        // Check if user not found (404 or 500 with "User not found")
        if (error.response?.status === 404 || error.response?.status === 500) {
          setProfileError("Không tìm thấy người dùng");
        } else {
          setProfileError("Đã xảy ra lỗi khi tải thông tin người dùng");
        }
      } finally {
        setLoading(false);
      }
    };

    if (profileId) {
      fetchProfileData();
    }
  }, [profileId, currentUser, refreshParam]);

  // Fetch user videos
  useEffect(() => {
    const fetchUserVideos = async () => {
      try {
        const response = await userService.getUserVideos(profileId, {
          page: 1,
          limit: 50,
        });
        const videos = response.videos || [];
        // console.log("📹 User videos received:", videos.length);
        // console.log("📊 First video data:", videos[0]);
        setUserVideos(videos);

        // Calculate total likes
        const likes = videos.reduce(
          (sum, video) => sum + (video.likes_count || video.like_count || 0),
          0
        );
        setTotalLikes(likes);
      } catch (error) {
        console.error("Error fetching user videos:", error);
        setUserVideos([]);
      }
    };

    if (profileId) {
      fetchUserVideos();
    }
  }, [profileId, refreshParam]);

  // Fetch liked videos - Refetch every time the "liked" tab is opened
  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        const numericId = parseInt(profileId);
        if (isNaN(numericId)) return;

        //  console.log("=== Fetching liked videos for userId:", numericId);
        const response = await userService.getUserLikedVideos(numericId, {
          page: 1,
          limit: 50,
        });
        // console.log("=== getUserLikedVideos response:", response);

        // response = { videos: [...], page, limit, total, pages }
        const videos = response.videos || [];
        // console.log("=== Liked videos received:", videos.length);
        setLikedVideos(videos);
      } catch (error) {
        console.error("Error fetching liked videos:", error);
        setLikedVideos([]);
      }
    };

    // Fetch when switching to liked tab OR when in feed mode (viewMode === "feed" && feedType === "liked")
    // This ensures data is available after reload in feed mode
    if (
      activeTab === "liked" ||
      (viewMode === "feed" && feedType === "liked")
    ) {
      fetchLikedVideos();
    }
  }, [activeTab, profileId, likedVideosRefreshTrigger, viewMode, feedType]);

  // Fetch playlists - Fetch saved videos from user's playlists
  useEffect(() => {
    const fetchSavedVideos = async () => {
      try {
        const numericId = parseInt(profileId);
        if (isNaN(numericId)) return;

        // console.log("=== Fetching saved videos for userId:", numericId);
        const response = await userService.getUserSavedVideos(numericId, {
          page: 1,
          limit: 50,
        });
        // console.log("=== getUserSavedVideos response:", response);

        // response = { videos: [...], page, limit, total, pages }
        const videos = response.videos || [];
        // console.log("=== Saved videos received:", videos.length);

        setPlaylists(videos);
      } catch (error) {
        console.error("Error fetching saved videos:", error);
        setPlaylists([]);
      }
    };

    // Always refetch when switching to playlists tab to ensure fresh data
    // Also fetch when in feed mode (viewMode === "feed" && feedType === "playlists")
    // This ensures data is available after reload in feed mode
    if (
      activeTab === "playlists" ||
      (viewMode === "feed" && feedType === "playlists")
    ) {
      fetchSavedVideos();
    }
  }, [activeTab, profileId, savedVideosRefreshTrigger, viewMode, feedType]);

  const handleFollowToggle = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    // console.log(
    //   "👉 Profile - Toggling follow for userId:",
    //   numericProfileId,
    //   "Current status:",
    //   isFollowing
    // );

    const wasFollowing = isFollowing;
    try {
      const result = await toggleFollow(numericProfileId);
      // console.log("✅ Profile - Follow toggled successfully:", result);
      if (result.success) {
        // Update followers count
        if (result.isFollowing) {
          setFollowersCount((prev) => prev + 1);
        } else {
          setFollowersCount((prev) => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  const handleEditProfile = () => {
    router.push("/profile/edit");
  };

  const handleMessage = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    try {
      const response = await messageService.createOrGetConversation({
        participantIds: [currentUser.id, profileId],
      });
      // Backend trầ về conversation object trực tiếp, không có wrapper .data
      const conversationId = response._id || response.id || response.data?._id || response.data?.id;
      if (conversationId) {
        router.push(`/messages?conversation=${conversationId}`);
      } else {
        console.error("No conversation ID found in response:", response);
        router.push("/messages");
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      router.push("/messages");
    }
  };

  const handleShareProfile = async () => {
    try {
      const profileUrl = `${window.location.origin}/profile/${profileId}`;
      await navigator.clipboard.writeText(profileUrl);
      setShowCopyNotification(true);
      setTimeout(() => {
        setShowCopyNotification(false);
      }, 2000);
    } catch (error) {
      console.error("Error copying profile link:", error);
      alert(`Link profile: ${window.location.origin}/profile/${profileId}`);
    }
  };

  const handleBlock = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    const confirmMessage = isBlocked
      ? "Bạn có chắc muốn bỏ chặn người dùng này?"
      : "Bạn có chắc muốn chặn người dùng này? Bạn sẽ không thấy nội dung của họ và họ không thể theo dõi bạn.";

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      const result = await userService.blockUser(numericProfileId);
      if (result.success) {
        setIsBlocked(result.data.isBlocked);
        // If blocked, also update follow status to false
        if (result.data.isBlocked) {
          setUserFollowStatus(numericProfileId, false);
        }
      }
    } catch (error) {
      console.error("Error blocking/unblocking user:", error);
      alert("Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  const videoList = useMemo(() => {
    let videos = [];
    if (feedType === "videos") {
      videos = [...userVideos];
    } else if (feedType === "liked") {
      videos = [...likedVideos];
    } else if (feedType === "playlists") {
      videos = [...playlists];
    }

    // Apply sorting only for videos tab
    if (videos.length > 0 && feedType === "videos") {
      // console.log(`🔄 Sorting videos by: ${sortKey}`);

      switch (sortKey) {
        case "new":
          // Mới nhất - Sort by upload date (newest first)
          videos.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0);
            const dateB = new Date(b.createdAt || b.created_at || 0);
            return dateB - dateA; // Newest first
          });
          // console.log(
          //   "📅 Sorted by date (newest first):",
          //   videos.slice(0, 3).map((v) => ({
          //     title: v.title,
          //     date: v.createdAt || v.created_at,
          //   }))
          // );
          break;
        case "old":
          // Cũ nhất - Sort by upload date (oldest first)
          videos.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0);
            const dateB = new Date(b.createdAt || b.created_at || 0);
            return dateA - dateB; // Oldest first
          });
          // console.log(
          //   "📅 Sorted by date (oldest first):",
          //   videos.slice(0, 3).map((v) => ({
          //     title: v.title,
          //     date: v.createdAt || v.created_at,
          //   }))
          // );
          break;
        case "trending":
        default:
          // Thịnh hành - Sort by views first, fallback to likes if views are equal
          videos.sort((a, b) => {
            const viewsA = a.views_count || a.views || 0;
            const viewsB = b.views_count || b.views || 0;

            // If views are different, sort by views
            if (viewsB !== viewsA) {
              return viewsB - viewsA;
            }

            // If views are equal (or both 0), sort by likes
            const likesA = a.likes_count || a.likes || 0;
            const likesB = b.likes_count || b.likes || 0;
            return likesB - likesA;
          });
          // console.log(
          //   "🔥 Sorted by trending (views, then likes):",
          //   videos.slice(0, 3).map((v) => ({
          //     title: v.title,
          //     views: v.views_count || v.views || 0,
          //     likes: v.likes_count || v.likes || 0,
          //   }))
          // );
          break;
      }
    }

    return videos;
  }, [feedType, userVideos, likedVideos, playlists, sortKey]);

  // Scroll to clicked video when entering feed mode
  useEffect(() => {
    if (viewMode === "feed" && startIndex > 0 && videoList.length > 0) {
      // Wait for DOM to render
      setTimeout(() => {
        const videoElement = document.getElementById(`video-${startIndex}`);
        if (videoElement) {
          videoElement.scrollIntoView({ behavior: "instant", block: "start" });
        }
      }, 100);
    }
  }, [viewMode, startIndex, videoList.length]);

  const handleVideoClick = (index, type) => {
    router.push(`/profile/${profileId}?view=feed&type=${type}&index=${index}`);
  };

  // Helper function to check if URL is a video
  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = [".mp4", ".webm", ".mov", ".avi", ".mkv"];
    const lowerUrl = url.toLowerCase();
    return (
      videoExtensions.some((ext) => lowerUrl.includes(ext)) ||
      lowerUrl.includes("/video/") ||
      (lowerUrl.includes("cloudinary.com") && !lowerUrl.includes("/image/"))
    );
  };

  // --- HÀM ĐÃ SỬA: Map data linh hoạt và không return null ---
  const transformVideoData = (video) => {
    // 1. Kiểm tra Photo Mode
    const isPhotoMode =
      video.images && Array.isArray(video.images) && video.images.length > 0;

    // 2. Tìm URL từ nhiều nguồn khác nhau để tránh lỗi thiếu trường
    let videoUrl =
      video.video_url || video.fileUrl || video.url || video.secure_url || "";
    let thumbnailUrl = video.thumbnail_url || video.thumb_url || "";

    // 3. Logic hoán đổi nếu URL bị lẫn lộn (chỉ áp dụng cho Video Mode)
    if (!isPhotoMode) {
      if (
        videoUrl &&
        !isVideoUrl(videoUrl) &&
        thumbnailUrl &&
        isVideoUrl(thumbnailUrl)
      ) {
        // Swap if thumbnail is actually the video
        [videoUrl, thumbnailUrl] = [thumbnailUrl, videoUrl];
      }
    }

    // 4. Lấy thông tin user từ video (user_info hoặc populated data)
    // Nếu video có user_info thì dùng, không thì fallback về video.user_id
    const videoUserId = video.user_info?.user_id || video.user_id;
    const videoUsername =
      video.user_info?.username || video.username || `user_${videoUserId}`;

    // Ưu tiên: profileData (nếu là video của profile đang xem) > user_info > video.avatar_url > fallback
    // Điều này đảm bảo avatar luôn mới nhất khi xem chính profile của user
    let videoAvatarUrl;
    if (profileData && videoUserId === profileData.user_id) {
      // Nếu video thuộc về chính profile đang xem, dùng avatar mới nhất từ profileData
      videoAvatarUrl =
        profileData.avatar_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
          profileData.username
        )}`;
    } else {
      // Nếu là video của người khác (tab liked), dùng user_info hoặc fallback
      videoAvatarUrl =
        video.user_info?.avatar_url ||
        video.avatar_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
          videoUsername
        )}`;
    }

    // 5. Return object luôn (không return null) để tránh crash UI
    const result = {
      id: video._id || video.id,
      userId: videoUserId, // ID của chủ video gốc
      title: video.title || "Untitled Video",
      views: video.views_count || video.view_count || video.views || 0,

      // Data quan trọng
      videoUrl: videoUrl,
      imageUrl: thumbnailUrl || (isPhotoMode && video.images[0]?.url) || "",
      images: video.images || [], // Cho Photo Mode

      username: videoUsername, // Username của chủ video gốc
      caption: video.description || "",
      music: video.music || "Original sound",
      likes: video.likes_count || video.like_count || 0,
      comments: video.comments_count || video.comment_count || 0,
      saves_count: video.saves_count || video.save_count || 0,
      shares: video.shares_count || video.share_count || 0,
      avatarUrl: videoAvatarUrl, // Avatar của chủ video gốc
      isLiked: video.is_liked || false, // Backend enriches this if user is logged in
      isSaved: video.is_saved || false, // Backend enriches this if user is logged in
      // Check if current user is following the video owner, not the profile being viewed
      isFollowing: videoUserId ? isFollowingFromContext(videoUserId) : false,
    };

    // console.log("🎬 Transform video:", {
    //   id: video._id,
    //   title: video.title?.substring(0, 30),
    //   views_count: video.views_count,
    //   view_count: video.view_count,
    //   views: video.views,
    //   mapped_views: result.views,
    // });

    return result;
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (viewMode === "feed") {
    const labelByType = {
      videos: "Video đã đăng",
      favorites: "Video yêu thích",
      liked: "Video đã thích",
      playlists: "Video đã lưu",
    };
    const label = labelByType[feedType] || "Video";

    return (
      <div className="w-full flex flex-col items-center">
        <div className="w-full sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.push(`/profile/${profileId}`)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <p className="text-sm text-gray-600">
            Đang xem {label} của{" "}
            <span className="font-semibold text-gray-900">
              {profileData?.display_name || profileId}
            </span>
          </p>
        </div>

        <div className="w-full flex flex-col items-center">
          {videoList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <PlayCircle size={64} className="mb-4" />
              <p className="text-lg font-semibold">Chưa có video nào</p>
              <p className="text-sm">
                {label} của người dùng sẽ hiển thị ở đây
              </p>
              <button
                onClick={() => router.push(`/profile/${profileId}`)}
                className="mt-6 px-6 py-2 bg-[#FE2C55] text-white rounded-md font-semibold hover:bg-[#e62a4d] transition-colors"
              >
                Quay lại profile
              </button>
            </div>
          ) : (
            videoList.map((video, index) => {
              // Gọi hàm transform đã sửa
              const transformedVideo =
                typeof video._id !== "undefined"
                  ? transformVideoData(video)
                  : video;

              return (
                <div
                  key={transformedVideo.id || index}
                  id={`video-${index}`}
                  className="w-full h-full snap-start"
                >
                  <VideoCard
                    data={transformedVideo}
                    isCommentOpen={openCommentVideoId === transformedVideo.id}
                    setIsCommentOpen={(isOpen) => {
                      setOpenCommentVideoId(
                        isOpen ? transformedVideo.id : null
                      );
                    }}
                    isGlobalMuted={isGlobalMuted}
                    setIsGlobalMuted={setIsGlobalMuted}
                    isLoggedIn={!!currentUser}
                    currentUser={
                      currentUser
                        ? {
                            id: currentUser.id,
                            username:
                              currentUser.username ||
                              currentUser.email?.split("@")[0] ||
                              "User",
                            avatarUrl:
                              currentUser.avatar_url ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.id}`,
                          }
                        : null
                    }
                    onLikeChange={handleLikeChange}
                    onSaveChange={handleSaveChange}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center">
      {/* Follow List Modal */}
      <FollowListModal
        isOpen={followModalOpen}
        onClose={() => setFollowModalOpen(false)}
        userId={numericProfileId}
        type={followModalType}
      />

      {/* Copy Notification Toast */}
      {showCopyNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <svg
              className="w-5 h-5 text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="font-medium">Đã sao chép link profile!</span>
          </div>
        </div>
      )}

      <div className="w-full max-w-6xl px-4 sm:px-8 py-10">
        {/* Error State */}
        {profileError && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {profileError}
            </h2>
            <p className="text-gray-500 mb-6">
              Người dùng này có thể không tồn tại hoặc đã bị xóa
            </p>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-2 bg-[#FE2C55] text-white rounded-md font-semibold hover:bg-[#e62a4d] transition-colors"
            >
              Về trang chủ
            </button>
          </div>
        )}

        {/* Profile Content - Only show if no error */}
        {!profileError && (
          <>
            {/* Profile Header */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
              {/* Avatar */}
              <div className="flex justify-center lg:justify-start">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                  <img
                    src={
                      profileData?.avatar_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                        profileId
                      )}`
                    }
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex flex-col items-center text-center gap-3 lg:items-start lg:text-left lg:pt-2 flex-1">
                {/* Display Name and Username */}
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-bold">
                    {profileData?.display_name ||
                      profileData?.username ||
                      profileId}
                  </h1>
                  <p className="text-gray-600 text-lg">
                    @{profileData?.username || profileId}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {isOwnProfile ? (
                    <>
                      <button
                        onClick={handleEditProfile}
                        className="px-6 py-2 bg-white border border-gray-300 text-gray-900 rounded-md text-sm font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2"
                      >
                        <Pencil size={16} />
                        Sửa hồ sơ
                      </button>
                      <button
                        onClick={handleShareProfile}
                        className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                        title="Chia sẻ profile"
                      >
                        <Share2 size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleFollowToggle}
                        className={`px-6 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${
                          isFollowing
                            ? "bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
                            : "bg-[#fe2c55] text-white hover:bg-[#d62447]"
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck size={16} />
                            Đang Follow
                          </>
                        ) : (
                          <>
                            <UserPlus size={16} />
                            Follow
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleMessage}
                        className="px-6 py-2 bg-white border border-gray-300 text-gray-900 rounded-md text-sm font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2"
                      >
                        <MessageCircle size={16} />
                        Tin nhắn
                      </button>
                      <button
                        onClick={handleBlock}
                        className={`px-6 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${
                          isBlocked
                            ? "bg-gray-100 border border-gray-300 text-gray-700 hover:bg-gray-200"
                            : "bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
                        }`}
                        title={isBlocked ? "Bỏ chặn" : "Chặn người dùng"}
                      >
                        <UserMinus size={16} />
                        {isBlocked ? "Đã chặn" : "Chặn"}
                      </button>
                      <button
                        onClick={handleShareProfile}
                        className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                        title="Chia sẻ profile"
                      >
                        <Share2 size={18} />
                      </button>
                      <ReportButton
                        reportedType="user"
                        reportedId={numericProfileId}
                        reportedTitle={
                          profileData?.username ||
                          profileData?.display_name ||
                          profileId
                        }
                        variant="icon"
                        className="border border-gray-300 bg-white"
                      />
                    </>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm lg:justify-start">
                  <div
                    className="flex items-center gap-1 cursor-pointer hover:text-gray-700 transition-colors"
                    onClick={() => {
                      setFollowModalType("following");
                      setFollowModalOpen(true);
                    }}
                  >
                    <span className="font-bold text-lg">{followingCount}</span>
                    <span className="text-gray-600">Đang Follow</span>
                  </div>
                  <div
                    className="flex items-center gap-1 cursor-pointer hover:text-gray-700 transition-colors"
                    onClick={() => {
                      setFollowModalType("followers");
                      setFollowModalOpen(true);
                    }}
                  >
                    <span className="font-bold text-lg">{followersCount}</span>
                    <span className="text-gray-600">Follower</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-lg">{totalLikes}</span>
                    <span className="text-gray-600">Thích</span>
                  </div>
                </div>

                {/* Bio */}
                <div className="max-w-lg">
                  {profileData?.bio ? (
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                      {profileData.bio}
                    </p>
                  ) : (
                    <p className="text-gray-400 text-sm italic">
                      Chưa có tiểu sử.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-10 border-b border-gray-200">
              <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center justify-center gap-8 lg:justify-start">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-2 pb-3 px-2 text-base font-semibold transition-colors ${
                          active
                            ? "text-gray-900 border-b-2 border-gray-900"
                            : "text-gray-500 hover:text-gray-800"
                        }`}
                      >
                        <Icon size={18} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort Buttons - Only show for videos tab */}
                {activeTab === "videos" && (
                  <div className="flex flex-wrap gap-3 justify-center lg:justify-end pb-3">
                    {[
                      { key: "trending", label: "Thịnh hành" },
                      { key: "new", label: "Mới nhất" },
                      { key: "old", label: "Cũ nhất" },
                    ].map((item) => (
                      <button
                        key={item.key}
                        onClick={() => setSortKey(item.key)}
                        className={`px-4 py-2 rounded-md border text-sm font-semibold transition-colors ${
                          sortKey === item.key
                            ? "bg-gray-800 text-white border-gray-800"
                            : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200 hover:text-gray-900"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Content Area */}
            {activeTab === "videos" && (
              <div className="mt-6">
                {videoList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <PlayCircle size={64} className="mb-4" />
                    <p className="text-lg font-semibold">Chưa có video nào</p>
                    <p className="text-sm">
                      Các video của người dùng sẽ hiển thị ở đây
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {videoList.map((video, idx) => {
                      const transformedVideo =
                        typeof video._id !== "undefined"
                          ? transformVideoData(video)
                          : video;
                      return (
                        <div
                          key={transformedVideo.id || idx}
                          className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group aspect-[9/16]"
                          onClick={() => handleVideoClick(idx, "videos")}
                        >
                          <img
                            src={
                              transformedVideo.imageUrl ||
                              "https://via.placeholder.com/400x600?text=No+Image"
                            }
                            alt={transformedVideo.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                          <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                            <PlayCircle size={18} />
                            <span className="text-sm font-semibold">
                              {transformedVideo.views || 0}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "liked" && (
              <div className="mt-6">
                {likedVideos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Heart size={64} className="mb-4" />
                    <p className="text-lg font-semibold">
                      Chưa có video đã thích
                    </p>
                    <p className="text-sm">
                      {isOwnProfile
                        ? "Video bạn thích sẽ hiển thị ở đây"
                        : "Video đã thích của người dùng sẽ hiển thị ở đây"}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {likedVideos.map((video, idx) => {
                      const transformedVideo =
                        typeof video._id !== "undefined"
                          ? transformVideoData(video)
                          : video;
                      return (
                        <div
                          key={transformedVideo.id || idx}
                          className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group aspect-[9/16]"
                          onClick={() => handleVideoClick(idx, "liked")}
                        >
                          <img
                            src={
                              transformedVideo.imageUrl ||
                              "https://via.placeholder.com/400x600?text=No+Image"
                            }
                            alt={transformedVideo.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                          <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                            <PlayCircle size={18} />
                            <span className="text-sm font-semibold">
                              {transformedVideo.views || 0}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "playlists" && (
              <div className="mt-6">
                {playlists.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <ListVideo size={64} className="mb-4" />
                    <p className="text-lg font-semibold">
                      Chưa có video đã lưu
                    </p>
                    <p className="text-sm">
                      {isOwnProfile
                        ? "Video bạn lưu sẽ hiển thị ở đây"
                        : "Video đã lưu của người dùng sẽ hiển thị ở đây"}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {playlists.map((video, idx) => {
                      const transformedVideo =
                        typeof video._id !== "undefined"
                          ? transformVideoData(video)
                          : video;
                      return (
                        <div
                          key={transformedVideo.id || idx}
                          className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group aspect-[9/16]"
                          onClick={() => handleVideoClick(idx, "playlists")}
                        >
                          <img
                            src={
                              transformedVideo.imageUrl ||
                              "https://via.placeholder.com/400x600?text=No+Image"
                            }
                            alt={transformedVideo.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                          <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                            <PlayCircle size={18} />
                            <span className="text-sm font-semibold">
                              {transformedVideo.views || 0}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
