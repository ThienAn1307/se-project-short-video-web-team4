"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import VideoCard from "../../../../../components/video/VideoCard";
import { useAuth } from "../../../../../context/AuthContext";
import { useFollow } from "../../../../../context/FollowContext";
import { videoService } from "../../../../../services/videoService";
import { userService } from "../../../../../services/userService";

export default function VideoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const { setUserFollowStatus } = useFollow();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCommentVideoId, setOpenCommentVideoId] = useState(null); // Track video nào đang mở comment
  const [isGlobalMuted, setIsGlobalMuted] = useState(false); // Bật âm thanh mặc định
  const [initialVideoIndex, setInitialVideoIndex] = useState(0);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const username = params.username;
        
        // Debug: Check if token exists
        const token = localStorage.getItem("accessToken");
        
        // Fetch posts by username
        const data = await videoService.getUserPosts(username, 1);
        if (data && data.data) {
          // Fetch user info cho tất cả videos song song
          const mappedVideos = await Promise.all(data.data.map(async (v) => {
            // Lấy user info từ API để có avatar và username thực
            let avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${v.user_id}`;
            let usernameDisplay = `user_${v.user_id}`;
            
            try {
              const userInfo = await userService.getUserProfile(v.user_id);
              if (userInfo && userInfo.data) {
                avatarUrl = userInfo.data.avatar_url || avatarUrl;
                usernameDisplay = userInfo.data.username || userInfo.data.display_name || usernameDisplay;
              }
            } catch (error) {
              console.warn(`Could not fetch user info for ${v.user_id}`);
            }

            return {
              id: v._id,
              userId: v.user_id,
              username: usernameDisplay,
              avatarUrl: avatarUrl,
              title: v.title || "",
              caption: v.description || "",
              videoUrl: v.video_url,
              imageUrl:
                v.thumbnail_url ||
                "https://via.placeholder.com/400x600?text=No+Thumbnail",
              images: v.images || [], // Thêm mảng ảnh cho Photo Mode
              music: v.music
                ? `${v.music.title} - ${v.music.artist}`
                : "Original Sound",
              likes: v.likes_count || 0,
              comments: v.comments_count || 0,
              shares: v.shares_count || 0,
              saves_count: v.saves_count || 0,
              isLiked: v.is_liked || false,
              isFollowing: v.is_following || false,
              isSaved: v.is_saved || false,
            };
          }));

          // Sync follow status to context
          mappedVideos.forEach((video) => {
            if (video.userId && video.isFollowing !== undefined) {
              setUserFollowStatus(video.userId, video.isFollowing);
            }
          });

          // Tìm vị trí của video hiện tại
          const videoIndex = mappedVideos.findIndex(
            (v) => v.id === params.videoId
          );

          if (videoIndex !== -1) {
            setVideos(mappedVideos);
            setInitialVideoIndex(videoIndex);
            setOpenCommentVideoId(params.videoId); // Mở comment cho video được share

            // Scroll đến video đúng sau khi render
            setTimeout(() => {
              const element = document.getElementById(`video-${videoIndex}`);
              if (element) {
                element.scrollIntoView({ 
                  behavior: "smooth", 
                  block: "center",
                  inline: "nearest"
                });
              }
            }, 300);
          } else {
            // Video không tìm thấy, về feed
            router.push("/");
          }
        }
      } catch (error) {
        console.error("Error loading videos:", error);
        router.push("/");
      } finally {
        setLoading(false);
      }
    };

    if (params.videoId) {
      fetchVideos();
    }
  }, [params.videoId, params.username, router]);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-black">
        <div className="animate-spin w-12 h-12 border-4 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
      </div>
    );
  }

  if (!videos.length) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-black">
        <p className="text-white">Video không tồn tại</p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      {videos.map((video, index) => (
        <div key={video.id} id={`video-${index}`} className="w-full h-full snap-start snap-always">
          <VideoCard
            data={video}
            isCommentOpen={openCommentVideoId === video.id}
            setIsCommentOpen={(isOpen) => {
              setOpenCommentVideoId(isOpen ? video.id : null);
            }}
            isGlobalMuted={isGlobalMuted}
            setIsGlobalMuted={setIsGlobalMuted}
            isLoggedIn={isLoggedIn}
            currentUser={
              user
                ? {
                    id: user.id || user.user_id,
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

      {/* Loading Spinner ở cuối trang */}
      <div className="py-8 w-full flex justify-center snap-start">
        <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full"></div>
      </div>
    </div>
  );
}
