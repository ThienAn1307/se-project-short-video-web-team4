"use client";
import React, { useState } from 'react';
import VideoCard from "../../components/video/VideoCard";

const VIDEOS = [
  {
    id: 1,
    username: "nature_vertical",
    caption: "Video Dọc 9:16 (Cloudinary Stable) 🌊 Video này crop từ server demo nên bao chạy!",
    music: "Ocean Sounds",
    likes: "50K",
    comments: "1.2K",
    saves: "3.5K",
    shares: "900",
    // Link Cloudinary Demo 
    videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.mp4",
    imageUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/v1652433066/samples/cld-sample-video.jpg", 
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
  },
  {
    id: 2,
    username: "sea_life",
    caption: "Con rùa biển (Video dọc) 🐢. Test khả năng hiển thị full màn hình.",
    music: "Under the Sea",
    likes: "25K",
    comments: "500",
    saves: "1.2K",
    shares: "300",
    // Một video khác từ Cloudinary Demo
    videoUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/samples/sea-turtle.mp4",
    imageUrl: "https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill/samples/sea-turtle.jpg",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
  },
  {
    id: 3,
    username: "big_buck_bunny",
    caption: "Video Ngang 16:9 (Để test letterbox đen trên dưới) 🐰",
    music: "Funny Bunny OST",
    likes: "10K",
    comments: "200",
    saves: "100",
    shares: "50",
    // Video ngang kinh điển
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    imageUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg", 
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=99",
  },
];

export default function HomePage() {
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);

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
        />
      ))}
      <div className="py-8 w-full flex justify-center snap-start">
         <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full"></div>
      </div>
    </div>
  );
}