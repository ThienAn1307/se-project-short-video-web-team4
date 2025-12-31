"use client";

import React, { useState } from 'react';
import { useAuth } from "../../../context/AuthContext";
import { 
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Play,
  Bookmark,
  User,
  Music
} from 'lucide-react';

// --- Mock Data (Dữ liệu giả lập) ---
const playlists = [
  { id: 1, title: "Thịnh hành", bg: "bg-gradient-to-r from-orange-500 to-red-600" },
  { id: 2, title: "Pop Music", bg: "bg-gradient-to-r from-purple-500 to-pink-500" },
  { id: 3, title: "Vlog", bg: "bg-gradient-to-r from-cyan-500 to-blue-500" },
  { id: 4, title: "Nhạc nhẹ", bg: "bg-gradient-to-r from-stone-400 to-stone-600" },
];

const musicTracks = [
  { id: 1, title: "Jingle Bells", artist: "Official Sound Studio", theme: "Giáng sinh", style: "Pop", duration: "00:50", lang: "Tiếng Anh", cover: "bg-red-500" },
  { id: 2, title: "Sunrise", artist: "Official Sound Studio", theme: "Dance", style: "Electronic", duration: "00:31", lang: "Không lời", cover: "bg-blue-600" },
  { id: 3, title: "Funny Duck", artist: "Animal Sounds", theme: "Hài hước", style: "Vui nhộn", duration: "00:15", lang: "Không lời", cover: "bg-yellow-400" },
  { id: 4, title: "Epic Battle", artist: "Cinematic Music", theme: "Hành động", style: "Hùng tráng", duration: "01:20", lang: "Không lời", cover: "bg-gray-800" },
  { id: 5, title: "Morning Coffee", artist: "Chill Vibes", theme: "Vlog", style: "Acoustic", duration: "00:45", lang: "Không lời", cover: "bg-amber-700" },
];

// --- Main Component ---
export default function MusicPage() {
  const { user } = useAuth();

  return (
    <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
      {/* Header */}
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

      {/* Main Content */}
      <main className="mt-8 px-6 lg:px-10 max-w-7xl mx-auto pb-10">
        
        {/* Title Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 min-h-[800px]">
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Thư viện âm thanh không giới hạn</h1>
            <p className="text-gray-500 text-sm mt-1">
              Sử dụng những âm thanh này để video của bạn không bị tắt tiếng. Âm thanh không giới hạn thời lượng sử dụng. <span className="text-blue-600 cursor-pointer font-medium hover:underline">Cách sử dụng?</span>
            </p>
          </div>

          {/* Playlists Grid */}
          <div className="mb-10">
            <div className="flex justify-between items-end mb-4">
               <h2 className="text-lg font-bold text-gray-800">Danh sách phát</h2>
               <div className="flex text-gray-400 text-sm gap-2">
                 <button className="hover:text-gray-800"><ChevronLeft size={20} /></button>
                 <span>1 / 2</span>
                 <button className="text-gray-800 hover:text-black"><ChevronRight size={20} /></button>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {playlists.map((playlist) => (
                <div key={playlist.id} className={`h-32 rounded-xl relative overflow-hidden group cursor-pointer ${playlist.bg}`}>
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all flex items-center justify-center">
                    <span className="text-white font-bold text-lg tracking-wide">{playlist.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Library Section */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-4">Thư viện</h2>
            
            {/* Filters Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
               <div className="flex flex-wrap gap-2">
                  <FilterDropdown label="Chủ đề" />
                  <FilterDropdown label="Phong cách" />
                  <FilterDropdown label="Thời lượng" />
                  <button className="text-sm font-semibold text-gray-500 hover:text-gray-800 px-2"> 
                    Sắp xếp theo Hot
                    </button>
               </div>

               <div className="relative w-full md:w-64">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <Search size={16} className="text-gray-400" />
                 </div>
                 <input 
                   type="text"
                   placeholder="Tìm kiếm âm thanh" 
                   className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-transparent hover:bg-gray-100 focus:bg-white focus:border-gray-300 rounded-md text-sm transition-all outline-none"
                 />
               </div>
            </div>

            {/* Tracks List (Table Header) */}
            <div className="grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1fr_0.5fr] gap-4 text-xs font-semibold text-gray-400 uppercase border-b border-gray-100 pb-3 px-2">
                <div>Âm thanh</div>
                <div className="hidden md:block">Chủ đề</div>
                <div className="hidden md:block">Phong cách</div>
                <div>Thời lượng</div>
                <div className="hidden sm:block">Ngôn ngữ</div>
                <div className="text-right">Hành động</div>
            </div>

            {/* Tracks List (Items) */}
            <div className="space-y-1 mt-2">
               {musicTracks.map((track) => (
                 <div key={track.id} className="grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1fr_0.5fr] gap-4 items-center py-3 px-2 hover:bg-gray-50 rounded-lg transition-colors group cursor-pointer">
                    
                    {/* Column 1: Sound Info */}
                    <div className="flex items-center gap-3">
                       <div className={`w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0 relative overflow-hidden ${track.cover}`}>
                          {/* Play Icon on Hover */}
                          <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center">
                             <Play size={16} fill="white" />
                          </div>
                          <Music size={18} className="group-hover:hidden"/>
                       </div>
                       <div className="min-w-0">
                          <h3 className="font-semibold text-gray-800 text-sm truncate">{track.title}</h3>
                          <p className="text-xs text-gray-500 truncate">{track.artist}</p>
                       </div>
                    </div>

                    {/* Column 2: Theme */}
                    <div className="text-sm text-gray-600 hidden md:block">{track.theme}</div>

                    {/* Column 3: Style */}
                    <div className="text-sm text-gray-600 hidden md:block">{track.style}</div>

                    {/* Column 4: Duration */}
                    <div className="text-sm text-gray-600">{track.duration}</div>

                    {/* Column 5: Language */}
                    <div className="text-sm text-gray-600 hidden sm:block">{track.lang}</div>

                    {/* Column 6: Action */}
                    <div className="text-right flex justify-end">
                       <button className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-all">
                          <Bookmark size={18} />
                       </button>
                    </div>
                 </div>
               ))}
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

// Helper Component cho nút lọc
const FilterDropdown = ({ label }) => (
  <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-xs font-semibold text-gray-700 transition-colors">
    {label} <ChevronDown size={14} />
  </button>
);