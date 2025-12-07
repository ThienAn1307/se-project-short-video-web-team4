"use client";
import React, { useState } from 'react';
import VideoCard from "../../components/video/VideoCard";

// Mock Data Video
const VIDEOS = [
  {
    id: 1,
    username: "nature_vertical",
    caption: "Video Dọc 9:16 (Cloudinary Stable) 🌊",
    music: "Ocean Sounds",
    likes: 50000,
    comments: 1200,
    saves: 3500,
    shares: 900,
    videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.mp4",
    imageUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.jpg", 
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    isLiked: true, 
    isFollowing: false, 
  },
  {
    id: 2,
    username: "sea_life",
    caption: "Con rùa biển (Video dọc) 🐢. Test khả năng hiển thị full màn hình.",
    music: "Under the Sea",
    likes: 25000,
    comments: 500,
    saves: 1200,
    shares: 300,
    videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/samples/sea-turtle.mp4",
    imageUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/samples/sea-turtle.jpg",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
    isLiked: false,
    isFollowing: true,
  },
  {
    id: 3,
    username: "big_buck_bunny",
    caption: "Video Ngang 16:9 (Để test letterbox đen trên dưới) 🐰",
    music: "Funny Bunny OST",
    likes: 10000,
    comments: 200,
    saves: 100,
    shares: 50,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    imageUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg", 
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=99",
    isLiked: false,
    isFollowing: false,
  },
];

export default function HomePage() {
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true); // Mặc định tắt tiếng
  const [isLoggedIn, setIsLoggedIn] = useState(true); // User Mode (Đổi thành false để test Guest)

  return (
    <div className="w-full flex flex-col items-center">
      {VIDEOS.map((video) => (
        <VideoCard 
          key={video.id} 
          data={video}
          isCommentOpen={isCommentOpen}
          setIsCommentOpen={setIsCommentOpen}
          isGlobalMuted={isGlobalMuted}
          setIsGlobalMuted={setIsGlobalMuted}
          isLoggedIn={isLoggedIn} 
        />
      ))}
      <div className="py-8 w-full flex justify-center snap-start">
         <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full"></div>
      </div>
    </div>
  );
}