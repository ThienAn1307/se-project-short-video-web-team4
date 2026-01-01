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
} from "lucide-react";
import VideoCard from "../../../../components/video/VideoCard";
import { userService } from "../../../../services/userService";
import { interactionService } from "../../../../services/interactionService";
import { postService } from "../../../../services/postService";
import { messageService } from "../../../../services/messageService";
import { useAuth } from "../../../../context/AuthContext";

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

  const [activeTab, setActiveTab] = useState("videos");
  const [sortKey, setSortKey] = useState("trending");
  const [profileData, setProfileData] = useState(null);
  const [userVideos, setUserVideos] = useState([]);
  const [likedVideos, setLikedVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);
  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const [activeCommentVideoId, setActiveCommentVideoId] = useState(null);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);

  const DEFAULT_PROFILE_ID = "concudautrencanhcay";
  const profileId = Array.isArray(params?.id)
    ? params?.id[0]
    : params?.id || DEFAULT_PROFILE_ID;

  const viewMode = searchParams.get("view"); // "feed" khi mở như home feed
  const feedType = searchParams.get("type") || activeTab;
  const refreshParam = searchParams.get("refresh"); // Trigger refresh after upload

  // Check if viewing own profile - use profileData.user_id after it's loaded
  const isOwnProfile = useMemo(() => {
    if (!currentUser || !profileData) {
      return false;
    }
    const isOwn = currentUser.id === profileData.user_id;
    console.log("=== isOwnProfile Check ===");
    console.log("Current User ID:", currentUser.id);
    console.log("Profile User ID:", profileData.user_id);
    console.log("Is Own Profile:", isOwn);
    console.log("========================");
    return isOwn;
  }, [currentUser, profileData]);

  // Debug logging
  useEffect(() => {
    console.log("=== Profile Debug (Full Data) ===");
    console.log("Current User:", currentUser);
    console.log("Profile Data:", profileData);
    console.log("Profile ID from URL:", profileId);
    console.log("Is Own Profile:", isOwnProfile);
    console.log("==================================");
  }, [currentUser, profileData, profileId, isOwnProfile]);

  // Fetch user profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setProfileError(null);

        // profileId có thể là numeric ID hoặc username
        // Backend sẽ tự detect và xử lý
        const response = await userService.getUserProfile(profileId);
        setProfileData(response.data);

        // Lấy numeric user_id từ response để dùng cho các API khác
        const actualUserId = response.data.user_id;

        // Get followers count
        const followersRes = await userService.getFollowers(actualUserId, {
          limit: 1,
        });
        setFollowersCount(followersRes.total || 0);

        // Get following count
        const followingRes = await userService.getFollowing(actualUserId, {
          limit: 1,
        });
        setFollowingCount(followingRes.total || 0);

        // Check if current user is following this profile
        if (currentUser && currentUser.id !== actualUserId) {
          try {
            const followResponse = await interactionService.checkFollowStatus(
              actualUserId
            );
            console.log("Follow status response:", followResponse);
            setIsFollowing(followResponse.isFollowing || false);
          } catch (error) {
            console.error("Error checking follow status:", error);
            setIsFollowing(false);
          }
        } else {
          setIsFollowing(false);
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
  }, [profileId, currentUser, refreshParam]); // Add refreshParam to trigger re-fetch

  // Fetch user videos
  useEffect(() => {
    const fetchUserVideos = async () => {
      try {
        // Wait for profileData to be loaded to get numeric user_id
        if (!profileData || !profileData.user_id) return;

        const actualUserId = profileData.user_id;

        console.log("=== Fetching user videos for userId:", actualUserId);
        const response = await userService.getUserVideos(actualUserId, {
          page: 1,
          limit: 50,
        });
        console.log("=== getUserVideos response:", response);

        // response = { videos: [...], page, limit, total, pages }
        const videos = response.videos || [];
        console.log("=== Videos received:", videos.length);
        console.log("=== First video sample:", videos[0]);

        setUserVideos(videos);

        // Calculate total likes
        const likes = videos.reduce(
          (sum, video) => sum + (video.like_count || 0),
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
  }, [profileData, refreshParam]); // Depend on profileData instead of profileId

  // Fetch liked videos
  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        // Wait for profileData to be loaded to get numeric user_id
        if (!profileData || !profileData.user_id) return;

        const actualUserId = profileData.user_id;

        console.log("=== Fetching liked videos for userId:", actualUserId);
        const response = await userService.getUserLikedVideos(actualUserId, {
          page: 1,
          limit: 50,
        });
        console.log("=== getUserLikedVideos response:", response);

        const videos = response.videos || [];
        console.log("=== Liked videos received:", videos.length);

        setLikedVideos(videos);
      } catch (error) {
        console.error("Error fetching liked videos:", error);
        setLikedVideos([]);
      }
    };

    if (activeTab === "liked") {
      fetchLikedVideos();
    }
  }, [activeTab, profileData]);

  // Fetch playlists (TODO: Add API endpoint)
  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        // TODO: Implement when backend API is ready
        setPlaylists([]);
      } catch (error) {
        console.error("Error fetching playlists:", error);
        setPlaylists([]);
      }
    };

    if (activeTab === "playlists") {
      fetchPlaylists();
    }
  }, [activeTab, profileId]);

  const handleFollowToggle = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }

    try {
      if (isFollowing) {
        await interactionService.unfollowUser(profileId);
        setIsFollowing(false);
        setFollowersCount((prev) => Math.max(0, prev - 1));
      } else {
        await interactionService.followUser(profileId);
        setIsFollowing(true);
        setFollowersCount((prev) => prev + 1);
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
      // Create or get conversation with this user
      const response = await messageService.createOrGetConversation({
        participantIds: [currentUser.id, profileId],
      });

      // Navigate to messages page with conversation ID
      const conversationId = response.data._id || response.data.id;
      router.push(`/messages?conversation=${conversationId}`);
    } catch (error) {
      console.error("Error creating conversation:", error);
      // If API fails, just navigate to messages page
      router.push("/messages");
    }
  };

  const handleShareProfile = async () => {
    try {
      // Tạo link profile
      const profileUrl = `${window.location.origin}/profile/${profileId}`;

      // Copy vào clipboard
      await navigator.clipboard.writeText(profileUrl);

      // Hiển thị thông báo
      setShowCopyNotification(true);

      // Tự động ẩn sau 2 giây
      setTimeout(() => {
        setShowCopyNotification(false);
      }, 2000);
    } catch (error) {
      console.error("Error copying profile link:", error);
      // Fallback: dùng alert nếu clipboard API không hoạt động
      alert(`Link profile: ${window.location.origin}/profile/${profileId}`);
    }
  };

  const videoList = useMemo(() => {
    let videos = [];
    if (feedType === "videos") {
      videos = [...userVideos]; // Chỉ dùng video thật, không fallback mock
    } else if (feedType === "liked") {
      videos = [...likedVideos]; // Chỉ dùng liked videos thật
    }

    // Sort videos based on sortKey
    if (videos.length > 0 && feedType === "videos") {
      switch (sortKey) {
        case "new":
          // Mới nhất - sort by createdAt descending
          videos.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0);
            const dateB = new Date(b.createdAt || b.created_at || 0);
            return dateB - dateA;
          });
          break;
        case "old":
          // Cũ nhất - sort by createdAt ascending
          videos.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0);
            const dateB = new Date(b.createdAt || b.created_at || 0);
            return dateA - dateB;
          });
          break;
        case "trending":
        default:
          // Thịnh hành - sort by views_count descending
          videos.sort((a, b) => {
            const viewsA = a.views_count || a.views || 0;
            const viewsB = b.views_count || b.views || 0;
            return viewsB - viewsA;
          });
          break;
      }
    }

    return videos;
  }, [feedType, userVideos, likedVideos, sortKey]);

  const handleVideoClick = (index, type) => {
    router.push(`/profile/${profileId}?view=feed&type=${type}&index=${index}`);
  };

  // Helper function to check if URL is a video
  const isVideoUrl = (url) => {
    if (!url) return false;
    const lowerUrl = url.toLowerCase();

    // Check for image extensions/indicators first
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"];
    const isImage =
      imageExtensions.some((ext) => lowerUrl.includes(ext)) ||
      lowerUrl.includes("/image/");

    if (isImage) return false;

    // Check for video extensions/indicators
    const videoExtensions = [".mp4", ".webm", ".mov", ".avi", ".mkv"];
    return (
      videoExtensions.some((ext) => lowerUrl.includes(ext)) ||
      lowerUrl.includes("/video/") ||
      (lowerUrl.includes("cloudinary.com") &&
        lowerUrl.includes("upload/") &&
        !isImage)
    );
  };

  // Transform video data for VideoCard
  const transformVideoData = (video) => {
    console.log("=== Transforming video:", video._id);
    console.log("video_url:", video.video_url);
    console.log("thumbnail_url:", video.thumbnail_url);
    console.log("Full video object:", video);

    // For image posts, use thumbnail as main media
    let mediaUrl = video.video_url || "";
    let thumbnailUrl = video.thumbnail_url || "";

    // Swap URLs if video_url is actually an image
    if (mediaUrl && !isVideoUrl(mediaUrl)) {
      console.log("video_url is an image, using it as mediaUrl");
      // This is an image post, use video_url as the media URL
      mediaUrl = video.video_url;
      thumbnailUrl = video.video_url; // Use same for thumbnail
    } else if (!mediaUrl && thumbnailUrl) {
      // No video_url, use thumbnail
      mediaUrl = thumbnailUrl;
    }

    // Validate we have some media URL
    if (!mediaUrl) {
      console.error("No media URL found for video:", video._id);
      return null;
    }

    return {
      id: video._id || video.id,
      title: video.title || "",
      views: video.views_count || video.view_count || 0,
      videoUrl: mediaUrl, // Can be image or video
      imageUrl: thumbnailUrl,
      username: profileData?.username || profileId,
      caption: video.description || "",
      music: video.music || "Original sound",
      likes: video.likes_count || video.like_count || 0,
      comments: video.comments_count || video.comment_count || 0,
      saves: video.saves_count || video.save_count || 0,
      shares: video.shares_count || video.share_count || 0,
      avatarUrl:
        profileData?.avatar_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
          profileId
        )}`,
      isLiked: video.is_liked || false,
      isFollowing: isFollowing,
      user_id: video.user_id, // Preserve user_id for API calls
    };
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
    };
    const label = labelByType[feedType] || "Video";

    return (
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-5xl sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-3">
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
              const transformedVideo =
                typeof video._id !== "undefined"
                  ? transformVideoData(video)
                  : video;
              // Skip invalid videos
              if (!transformedVideo) return null;

              return (
                <div
                  key={transformedVideo.id}
                  className="w-full h-full snap-start"
                >
                  <VideoCard
                    data={transformedVideo}
                    isCommentOpen={activeCommentVideoId === transformedVideo.id}
                    setIsCommentOpen={(isOpen) => {
                      setActiveCommentVideoId(
                        isOpen ? transformedVideo.id : null
                      );
                    }}
                    isGlobalMuted={isGlobalMuted}
                    setIsGlobalMuted={setIsGlobalMuted}
                    isLoggedIn={!!currentUser}
                    currentUser={currentUser}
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
                {/* Username and Display Name */}
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-bold">
                    {profileData?.username || profileId}
                  </h1>
                  {profileData?.display_name && (
                    <p className="text-gray-600 text-lg">
                      {profileData.display_name}
                    </p>
                  )}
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
                        onClick={handleShareProfile}
                        className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                        title="Chia sẻ profile"
                      >
                        <Share2 size={18} />
                      </button>
                    </>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm lg:justify-start">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-gray-700">
                    <span className="font-bold text-lg">{followingCount}</span>
                    <span className="text-gray-600">Đang Follow</span>
                  </div>
                  <div className="flex items-center gap-1 cursor-pointer hover:text-gray-700">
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
                {userVideos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <PlayCircle size={64} className="mb-4" />
                    <p className="text-lg font-semibold">Chưa có video nào</p>
                    <p className="text-sm">
                      Các video của người dùng sẽ hiển thị ở đây
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {userVideos.map((video, idx) => (
                      <div
                        key={video._id || video.id}
                        className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group aspect-[9/16]"
                        onClick={() => handleVideoClick(idx, "videos")}
                      >
                        <img
                          src={video.thumbnail_url || video.imageUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                        <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                          <PlayCircle size={18} />
                          <span className="text-sm font-semibold">
                            {video.view_count || 0}
                          </span>
                        </div>
                      </div>
                    ))}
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
                    {likedVideos.map((video, idx) => (
                      <div
                        key={video._id || video.id}
                        className="relative rounded-lg overflow-hidden bg-gray-100 cursor-pointer group aspect-[9/16]"
                        onClick={() => handleVideoClick(idx, "liked")}
                      >
                        <img
                          src={video.thumbnail_url || video.imageUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                        <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                          <PlayCircle size={18} />
                          <span className="text-sm font-semibold">
                            {video.view_count || 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "playlists" && (
              <div className="mt-6">
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <ListVideo size={64} className="mb-4" />
                  <p className="text-lg font-semibold">Chưa có playlist nào</p>
                  <p className="text-sm">
                    {isOwnProfile
                      ? "Tạo playlist để sắp xếp video của bạn"
                      : "Playlist của người dùng sẽ hiển thị ở đây"}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
