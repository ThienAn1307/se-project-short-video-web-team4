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

const buildMockVideos = (profileId) => {
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profileId)}`;
  return [
    {
      id: 1,
      title: "Meerkat vibes",
      views: 140,
      videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Meerkat đang nhìn gì thế?",
      music: "Calm beat",
      likes: 1200,
      comments: 220,
      saves: 80,
      shares: 40,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 2,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
    {
      id: 3,
      title: "Abstract wave",
      views: 520,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Chuyển động 3D mượt",
      music: "Chill synth",
      likes: 4200,
      comments: 900,
      saves: 240,
      shares: 180,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 4,
      title: "Abstract wave",
      views: 520,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Chuyển động 3D mượt",
      music: "Chill synth",
      likes: 4200,
      comments: 900,
      saves: 240,
      shares: 180,
      avatarUrl: avatar,
      isLiked: false,
      isFollowing: true,
    },
    {
      id: 5,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
    {
      id: 6,
      title: "Sóng biển",
      views: 30,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      username: profileId,
      caption: "Sóng chiều hiền hòa",
      music: "Ocean sounds",
      likes: 3200,
      comments: 640,
      saves: 140,
      shares: 90,
      avatarUrl: avatar,
      isLiked: true,
      isFollowing: true,
    },
  ];
};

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
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);
  
  const DEFAULT_PROFILE_ID = "concudautrencanhcay";
  const profileId = Array.isArray(params?.id)
    ? params?.id[0]
    : params?.id || DEFAULT_PROFILE_ID;

  const viewMode = searchParams.get("view"); // "feed" khi mở như home feed
  const feedType = searchParams.get("type") || activeTab;
  const refreshParam = searchParams.get("refresh"); // Trigger refresh after upload

  // Check if viewing own profile - compare with numeric ID
  const numericProfileId = parseInt(profileId);
  const isOwnProfile = useMemo(() => {
    if (!currentUser || isNaN(numericProfileId)) {
      console.log('=== isOwnProfile Check (EARLY RETURN) ===');
      console.log('Current User:', currentUser);
      console.log('Numeric Profile ID:', numericProfileId);
      console.log('NaN check:', isNaN(numericProfileId));
      console.log('==========================================');
      return false;
    }
    const isOwn = currentUser.id === numericProfileId;
    console.log('=== isOwnProfile Check ===');
    console.log('Current User:', JSON.stringify(currentUser));
    console.log('Current User ID (type):', typeof currentUser.id, currentUser.id);
    console.log('Profile ID from URL (type):', typeof numericProfileId, numericProfileId);
    console.log('Comparison (===):', currentUser.id === numericProfileId);
    console.log('Comparison (==):', currentUser.id == numericProfileId);
    console.log('Is Own Profile:', isOwn);
    console.log('========================');
    return isOwn;
  }, [currentUser, numericProfileId]);

  // Debug logging
  useEffect(() => {
    console.log('=== Profile Debug (Full Data) ===');
    console.log('Current User:', currentUser);
    console.log('Profile Data:', profileData);
    console.log('Profile ID from URL:', profileId, '(numeric:', numericProfileId, ')');
    console.log('Is Own Profile:', isOwnProfile);
    console.log('==================================');
  }, [currentUser, profileData, profileId, numericProfileId, isOwnProfile]);

  // Fetch user profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        
        // Validate profileId is a number (backend only accepts numeric IDs)
        const numericId = parseInt(profileId);
        if (isNaN(numericId)) {
          console.error('Invalid profile ID (must be numeric):', profileId);
          throw new Error('Profile ID must be a number');
        }
        
        const response = await userService.getUserProfile(numericId);
        setProfileData(response.data);
        
        // Get followers count
        const followersRes = await userService.getFollowers(numericId, { limit: 1 });
        setFollowersCount(followersRes.total || 0);
        
        // Get following count
        const followingRes = await userService.getFollowing(numericId, { limit: 1 });
        setFollowingCount(followingRes.total || 0);
        
        // Check if current user is following this profile
        if (currentUser && currentUser.id !== numericId) {
          // TODO: Add API to check if following
          setIsFollowing(false);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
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
        const numericId = parseInt(profileId);
        if (isNaN(numericId)) return;
        
        const response = await userService.getUserVideos(numericId, { page: 1, limit: 50 });
        // response = { videos: [...], page, limit, total, pages }
        const videos = response.videos || [];
        setUserVideos(videos);
        
        // Calculate total likes
        const likes = videos.reduce((sum, video) => sum + (video.like_count || 0), 0);
        setTotalLikes(likes);
      } catch (error) {
        console.error("Error fetching user videos:", error);
        setUserVideos([]);
      }
    };

    if (profileId) {
      fetchUserVideos();
    }
  }, [profileId, refreshParam]); // Add refreshParam to trigger re-fetch

  // Fetch liked videos (TODO: Add API endpoint)
  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        // TODO: Implement when backend API is ready
        // const response = await userService.getLikedVideos(profileId);
        // setLikedVideos(response.data || []);
        setLikedVideos([]);
      } catch (error) {
        console.error("Error fetching liked videos:", error);
        setLikedVideos([]);
      }
    };

    if (activeTab === "liked") {
      fetchLikedVideos();
    }
  }, [activeTab, profileId]);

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
        setFollowersCount(prev => Math.max(0, prev - 1));
      } else {
        await interactionService.followUser(profileId);
        setIsFollowing(true);
        setFollowersCount(prev => prev + 1);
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
        participantIds: [currentUser.id, profileId]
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

  const preparedVideos = useMemo(() => buildMockVideos(profileId), [profileId]);
  const preparedLiked = useMemo(() => buildMockVideos(`${profileId}-liked`).reverse(), [profileId]);

  const videoList = useMemo(() => {
    if (feedType === "videos") return userVideos.length > 0 ? userVideos : preparedVideos;
    if (feedType === "liked") return likedVideos.length > 0 ? likedVideos : preparedLiked;
    return [];
  }, [feedType, userVideos, likedVideos, preparedVideos, preparedLiked]);

  const handleVideoClick = (index, type) => {
    router.push(`/profile/${profileId}?view=feed&type=${type}&index=${index}`);
  };

  // Helper function to check if URL is a video
  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    const lowerUrl = url.toLowerCase();
    return videoExtensions.some(ext => lowerUrl.includes(ext)) || 
           lowerUrl.includes('/video/') || 
           (lowerUrl.includes('cloudinary.com') && !lowerUrl.includes('/image/'));
  };

  // Transform video data for VideoCard
  const transformVideoData = (video) => {
    // Validate and fix video/thumbnail URLs if needed
    let videoUrl = video.video_url || '';
    let thumbnailUrl = video.thumbnail_url || '';
    
    // If video_url looks like an image, try to fix it
    if (videoUrl && !isVideoUrl(videoUrl)) {
      console.warn('Invalid video URL in profile:', video._id, videoUrl);
      if (thumbnailUrl && isVideoUrl(thumbnailUrl)) {
        // Swap if thumbnail is actually the video
        [videoUrl, thumbnailUrl] = [thumbnailUrl, videoUrl];
      } else {
        // Cannot fix - return null to skip
        console.error('Cannot find valid video URL for:', video._id);
        return null;
      }
    }
    
    // Final validation
    if (!videoUrl || !isVideoUrl(videoUrl)) {
      console.error('Skipping video with invalid URL:', video._id);
      return null;
    }

    return {
      id: video._id || video.id,
      title: video.title || "",
      views: video.view_count || 0,
      videoUrl: videoUrl,
      imageUrl: thumbnailUrl,
      username: profileData?.username || profileId,
      caption: video.description || "",
      music: video.music || "Original sound",
      likes: video.like_count || 0,
      comments: video.comment_count || 0,
      saves: video.save_count || 0,
      shares: video.share_count || 0,
      avatarUrl: profileData?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profileId)}`,
      isLiked: video.is_liked || false,
      isFollowing: isFollowing,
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
          {videoList.map((video) => {
            const transformedVideo = typeof video._id !== 'undefined' ? transformVideoData(video) : video;
            // Skip invalid videos
            if (!transformedVideo) return null;
            
            return (
              <VideoCard
                key={transformedVideo.id}
                data={transformedVideo}
                isCommentOpen={false}
                setIsCommentOpen={() => {}}
                isGlobalMuted={true}
                setIsGlobalMuted={() => {}}
                isLoggedIn={!!currentUser}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-6xl px-4 sm:px-8 py-10">
        {/* Profile Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
          {/* Avatar */}
          <div className="flex justify-center lg:justify-start">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
              <img
                src={
                  profileData?.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profileId)}`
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
                  <button className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors">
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
                  <button className="p-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors">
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
                <p className="text-gray-400 text-sm italic">Chưa có tiểu sử.</p>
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
                      active ? "text-gray-900 border-b-2 border-gray-900" : "text-gray-500 hover:text-gray-800"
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
                <p className="text-sm">Các video của người dùng sẽ hiển thị ở đây</p>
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
                      <span className="text-sm font-semibold">{video.view_count || 0}</span>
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
                <p className="text-lg font-semibold">Chưa có video đã thích</p>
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
                      <span className="text-sm font-semibold">{video.view_count || 0}</span>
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
      </div>
    </div>
  );
}
