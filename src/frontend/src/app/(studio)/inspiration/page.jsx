"use client";

import React, { useState } from 'react';
import { useAuth } from "../../../context/AuthContext";
import { 
  LayoutDashboard, 
  FileVideo, 
  BarChart2, 
  MessageSquare, 
  Lightbulb, 
  Music, 
  HelpCircle, 
  Upload,
  User,
  Play,
  Heart
} from 'lucide-react';

// --- Mock Data ---
const mockVideos = [
  { rank: 1, title: "Double Game 🤯 part 1", views: "215M", likes: "3.3M", tags: "#trick #fun", color: "bg-orange-300" },
  { rank: 2, title: "Bài hát mới cực chill", views: "155M", likes: "14M", tags: "#music #cover", color: "bg-blue-300" },
  { rank: 3, title: "Mẹo vặt cuộc sống London", views: "69M", likes: "269K", tags: "#lifehack #uk", color: "bg-red-300" },
  { rank: 4, title: "Thử thách ăn cay", views: "73M", likes: "282K", tags: "#challenge #spicy", color: "bg-green-300" },
  { rank: 5, title: "Kungfu skill đỉnh cao", views: "83M", likes: "6.5M", tags: "#kungfu #skill", color: "bg-gray-400" },
  { rank: 6, title: "Mèo cute phô mai que", views: "50M", likes: "5M", tags: "#cat #pet", color: "bg-yellow-200" },
  { rank: 7, title: "Du lịch Việt Nam", views: "45M", likes: "2.1M", tags: "#travel #vn", color: "bg-teal-300" },
  { rank: 8, title: "Hướng dẫn code React", views: "30M", likes: "1.2M", tags: "#code #tech", color: "bg-purple-300" },
  { rank: 9, title: "Giáng sinh an lành", views: "28M", likes: "900K", tags: "#xmas #holiday", color: "bg-pink-300" },
  { rank: 10, title: "Xe phân khối lớn", views: "25M", likes: "850K", tags: "#moto #speed", color: "bg-indigo-300" },
];

const categories = ["Tất cả", "Giải trí", "Làm đẹp", "Thể thao", "Đời sống", "Công nghệ", "Thú cưng", "Du lịch", "Ẩm thực"];

// --- Component Thẻ Video ---
const InspirationCard = ({ rank, title, views, likes, tags, color }) => (
  <div className="flex flex-col gap-2 cursor-pointer group">
    <div className={`relative aspect-[9/16] ${color} rounded-lg overflow-hidden shadow-sm transition-transform group-hover:scale-[1.02]`}>
      
      <div className="absolute top-0 left-3 bg-gradient-to-b from-yellow-300 to-yellow-500 text-black font-bold text-sm px-2 pt-1 pb-2 rounded-b-md shadow-md z-10">
        {rank}
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 pt-8">
        <div className="flex items-center gap-3 text-white text-xs font-semibold">
          <div className="flex items-center gap-1">
            <Play size={12} fill="white" /> {views}
          </div>
          <div className="flex items-center gap-1">
            <Heart size={12} /> {likes}
          </div>
        </div>
      </div>
    </div>

    <div>
      <h3 className="text-gray-900 font-semibold text-sm line-clamp-1 leading-tight group-hover:text-blue-600">
        {title}
      </h3>
      <p className="text-gray-500 text-xs mt-1">{tags}</p>
    </div>
  </div>
);

// --- Main Page ---
export default function InspirationPage() {
  const [activeCat, setActiveCat] = useState('Tất cả');
  const { user } = useAuth();

  return (
    <div className="w-full bg-white min-h-screen font-sans">
      
      {/* Header Profile */}
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
         <a href={user?.id ? `/profile/${user.id}` : "/login"} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
                <img
                    src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`}
                    alt={user?.display_name || "Hồ sơ"}
                    className="w-full h-full object-cover"
                />
            </div>
        </a>
      </header>

      <main className="px-8 py-6 max-w-[1600px] mx-auto lg:px-10">
        

        {/* danh sách Categories (Lọc theo chủ đề)*/}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide border-b border-gray-200">
            {categories.map((cat) => (
                <button 
                    key={cat}
                    onClick={() => setActiveCat(cat)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-colors 
                    ${activeCat === cat 
                        ? 'bg-black text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                    {cat}
                </button>
            ))}
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8">
            {mockVideos.map((video) => (
                <InspirationCard 
                    key={video.rank}
                    rank={video.rank}
                    title={video.title}
                    views={video.views}
                    likes={video.likes}
                    tags={video.tags}
                    color={video.color}
                />
            ))}
        </div>

      </main>
    </div>
  );
}