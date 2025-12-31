"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import VideoCard from "../../components/video/VideoCard";
import { useAuth } from "../../context/AuthContext";
import { videoService } from "../../services/videoService";

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);
  const { isLoggedIn, user } = useAuth();
  const lastVideoRef = useRef(null); // Ref cho video cuối cùng

  // Helper function to check if URL is a video
  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    const lowerUrl = url.toLowerCase();
    // Check if URL contains video-related paths or extensions
    return videoExtensions.some(ext => lowerUrl.includes(ext)) || 
           lowerUrl.includes('/video/') || 
           (lowerUrl.includes('cloudinary.com') && !lowerUrl.includes('/image/'));
  };

  // Map dữ liệu từ backend
  const mapVideoData = (v) => {
    // Debug: Log raw video data
    console.log('=== Processing Video ===');
    console.log('Video ID:', v._id);
    console.log('video_url:', v.video_url);
    console.log('thumbnail_url:', v.thumbnail_url);
    console.log('Raw video object:', v);
    
    // Validate video URL - ensure it's actually a video, not an image
    let videoUrl = v.video_url;
    let thumbnailUrl = v.thumbnail_url;
    
    // If no video_url at all, skip
    if (!videoUrl) {
      console.error('No video_url field for video:', v._id);
      return null;
    }
    
    // If video_url looks like an image URL, try to fix it
    if (!isVideoUrl(videoUrl)) {
      console.warn('Invalid video URL detected (looks like image):', videoUrl);
      // Try to swap if thumbnail looks like video
      if (thumbnailUrl && isVideoUrl(thumbnailUrl)) {
        console.log('Swapping video and thumbnail URLs');
        [videoUrl, thumbnailUrl] = [thumbnailUrl, videoUrl];
      } else {
        // Check if this is actually a valid video URL that our validator is rejecting
        // Some Cloudinary URLs might not match our pattern
        console.warn('Video URL validation failed, but will try to use it anyway:', videoUrl);
        // Don't skip - let the browser try to load it
      }
    }

    return {
      id: v._id,
      userId: v.user_id,
      username: `user_${v.user_id}`,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${v.user_id}`,
      caption: v.title || v.description,
      videoUrl: videoUrl || '',
      imageUrl: thumbnailUrl || "https://via.placeholder.com/400x600?text=No+Thumbnail",
      music: v.music ? `${v.music.title} - ${v.music.artist}` : "Original Sound",
      likes: v.likes_count || 0,
      comments: v.comments_count || 0,
      shares: v.shares_count || 0,
      saves: 0,
      isLiked: false,
      isFollowing: false,
    };
  };

  // Load videos ban đầu
  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const data = await videoService.getFeed(1);
        
        console.log('=== Feed API Response ===');
        console.log('Data:', data);
        console.log('Videos count:', data?.data?.length);
        
        if (data && data.data) {
          const mappedVideos = data.data
            .map(mapVideoData)
            .filter(v => v !== null); // Filter out invalid videos
          
          console.log('Mapped videos count:', mappedVideos.length);
          setVideos(mappedVideos);
          
          // Check nếu còn trang tiếp theo
          if (data.pagination) {
            console.log('Initial load pagination:', data.pagination);
            setHasMore(data.pagination.page < data.pagination.pages);
          } else {
            setHasMore(mappedVideos.length >= 5); // Fallback nếu không có pagination
          }
        }
      } catch (error) {
        console.error("Error fetching initial videos:", error);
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
    console.log('Loading more videos, current page:', page);
    try {
      const nextPage = page + 1;
      console.log('Fetching page:', nextPage);
      const data = await videoService.getFeed(nextPage);
      
      if (data && data.data && data.data.length > 0) {
        const mappedVideos = data.data
          .map(mapVideoData)
          .filter(v => v !== null); // Filter out invalid videos
        console.log('Loaded', mappedVideos.length, 'more videos');
        
        // Filter out duplicates - chỉ thêm videos chưa có
        setVideos(prev => {
          const existingIds = new Set(prev.map(v => v.id));
          const newVideos = mappedVideos.filter(v => !existingIds.has(v.id));
          console.log('New unique videos:', newVideos.length);
          return [...prev, ...newVideos];
        });
        
        setPage(nextPage);
        
        // Check nếu còn trang tiếp theo
        if (data.pagination) {
          console.log('Load more pagination:', data.pagination);
          const stillHasMore = data.pagination.page < data.pagination.pages;
          console.log('Has more pages?', stillHasMore);
          setHasMore(stillHasMore);
        } else {
          setHasMore(data.data.length >= 5);
        }
      } else {
        console.log('No more data');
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
          console.log('Last video is visible, loading more...');
          loadMoreVideos();
        }
      },
      { 
        threshold: 0.5, // Trigger khi 50% video cuối visible
        rootMargin: '100px' // Bắt đầu load trước 100px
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
      {loading && (
         <div className="mt-20 text-gray-500">Đang tải video...</div>
      )}

      {!loading && videos.length === 0 && (
         <div className="mt-20 text-gray-500">Chưa có video nào trên hệ thống.</div>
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
            currentUser={user ? {
              username: user.username || user.email?.split('@')[0] || 'User',
              avatarUrl: user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`
            } : null}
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