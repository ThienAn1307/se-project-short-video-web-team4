"use client";

import React, { useState } from 'react';
import { useAuth } from "../../../context/AuthContext";
import { 
  MoreHorizontal,
  ChevronDown,
  Play,
  Heart,
  MessageCircle,
  Share2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

// --- Mock Data ---
const chartData = [
  { date: 'Dec 13', value: 0 },
  { date: 'Dec 14', value: 0 },
  { date: 'Dec 15', value: 0 },
  { date: 'Dec 16', value: 0 },
  { date: 'Dec 17', value: 0 },
  { date: 'Dec 18', value: 0 },
  { date: 'Dec 19', value: 0 },
];

const recentPosts = [
  { id: 1, desc: "No description", date: "Mar 7, 10:34 AM", views: 0, likes: 0, comments: 0, thumbnail: "bg-red-900" },
  { id: 2, desc: "No description", date: "Jul 30, 12:01 AM", views: 0, likes: 0, comments: 0, thumbnail: "bg-gray-400" },
];

const trendingVideos = [
  { id: 1, title: "Double Game 🤯 part 1", views: "217M", likes: "3.3M", bg: "bg-yellow-600" },
  { id: 2, title: "New Heart", views: "156M", likes: "14M", bg: "bg-blue-400" },
  { id: 3, title: "UK London", views: "70M", likes: "272K", bg: "bg-red-500" },
  { id: 4, title: "British Celebrities", views: "74M", likes: "286K", bg: "bg-green-500" },
  { id: 5, title: "Kungfu Skills", views: "83M", likes: "6.5M", bg: "bg-gray-700" },
];


const MetricTab = ({ label, value, subValue, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex-1 py-4 px-2 flex flex-col items-center border-b-2 transition-colors ${active ? 'border-blue-500' : 'border-transparent hover:bg-gray-50'}`}
  >
    <span className={`text-sm font-medium ${active ? 'text-black' : 'text-gray-500'}`}>{label}</span>
    <span className={`text-xl font-bold mt-1 ${active ? 'text-blue-500' : 'text-black'}`}>{value}</span>
    <span className="text-xs text-gray-400 mt-1">{subValue}</span>
  </button>
);

const PostItem = ({ post }) => (
  <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-16 rounded-md ${post.thumbnail} flex-shrink-0 relative overflow-hidden`}>
         <div className="absolute bottom-1 right-1 text-[10px] text-white font-bold bg-black/50 px-1 rounded">00:18</div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{post.desc}</p>
        <p className="text-xs text-gray-500 mt-1">{post.date}</p>
      </div>
    </div>
    
    <div className="flex items-center gap-6 text-gray-400">
      <div className="flex flex-col items-center w-8">
        <Play size={16} />
        <span className="text-xs mt-1">{post.views}</span>
      </div>
      <div className="flex flex-col items-center w-8">
        <Heart size={16} />
        <span className="text-xs mt-1">{post.likes}</span>
      </div>
      <div className="flex flex-col items-center w-8">
        <MessageCircle size={16} />
        <span className="text-xs mt-1">{post.comments}</span>
      </div>
    </div>
  </div>
);

// --- Main Page ---
export default function HomePage() {
  const [activeMetric, setActiveMetric] = useState('views');
  const { user } = useAuth();

  return (
    <div className="w-full min-h-screen font-sans pb-20 bg-[#F8F8F8]">
      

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
      <main className="mt-8 px-6 lg:px-10 max-w-7xl mx-auto space-y-6">
        
        {/* 1. User Info Header */}
        <div className="flex items-center gap-4">
           <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden border border-gray-300">
              <img src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`} className="w-full h-full object-cover" />
           </div>
           <div>
             <h1 className="text-xl font-bold text-gray-900">{user?.username || "User"}</h1>
             <p className="text-sm text-gray-500 mt-1">
               Likes <strong>0</strong> • Followers <strong>147</strong> • Following <strong>95</strong>
             </p>
           </div>
        </div>

        {/* 2. Key Metrics Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
             <h2 className="text-lg font-bold text-gray-900">Số liệu chính</h2>
             <button className="text-sm text-gray-600 border border-gray-300 rounded px-3 py-1.5 flex items-center gap-2 hover:bg-gray-50">
               7 ngày qua <ChevronDown size={14} />
             </button>
           </div>
           
           <div className="flex border-b border-gray-100">
             <MetricTab label="Video views" value="0" subValue="0 (--)" active={activeMetric === 'views'} onClick={() => setActiveMetric('views')} />
             <MetricTab label="Profile views" value="0" subValue="0 (--)" active={activeMetric === 'profile'} onClick={() => setActiveMetric('profile')} />
             <MetricTab label="Likes" value="0" subValue="0 (--)" active={activeMetric === 'likes'} onClick={() => setActiveMetric('likes')} />
             <MetricTab label="Comments" value="0" subValue="0 (--)" active={activeMetric === 'comments'} onClick={() => setActiveMetric('comments')} />
             <MetricTab label="Shares" value="0" subValue="0 (--)" active={activeMetric === 'shares'} onClick={() => setActiveMetric('shares')} />
           </div>

           <div className="h-64 w-full p-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} dy={10} />
                  <Tooltip cursor={{ stroke: '#E5E7EB', strokeWidth: 2 }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* 3. Recent Posts & Latest Comments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
               <h2 className="text-lg font-bold text-gray-900">Bài đăng gần đây</h2>
               <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal size={20}/></button>
            </div>
            <div>
               {recentPosts.map(post => <PostItem key={post.id} post={post} />)}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100">
               <h2 className="text-lg font-bold text-gray-900">Bình luận mới nhất</h2>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[200px]">
               <p className="text-gray-400 text-sm">Chưa có bình luận nào</p>
            </div>
          </div>
        </div>

        {/* 4. Inspiration Section (Simplified) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
           <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                Cảm hứng <ChevronDown size={18} className="-rotate-90"/>
              </h2>
              <div className="flex gap-4 text-sm font-semibold">
                 <span className="text-black border-b-2 border-black pb-1 cursor-pointer">Đang thịnh hành</span>
                 <span className="text-gray-500 hover:text-gray-800 cursor-pointer">Được đề xuất</span>
              </div>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {trendingVideos.map((video) => (
                <div key={video.id} className="cursor-pointer group">
                   <div className={`aspect-[9/16] ${video.bg} rounded-lg relative overflow-hidden mb-2`}>
                      <div className="absolute top-0 left-2 bg-yellow-400 text-black font-bold text-xs px-1.5 py-0.5 rounded-b shadow-sm">
                        {video.id}
                      </div>
                      <div className="absolute bottom-2 left-2 text-white text-[10px] font-bold flex gap-2">
                         <span className="flex items-center gap-0.5"><Play size={10} fill="white"/> {video.views}</span>
                      </div>
                   </div>
                   <p className="text-xs font-semibold text-gray-800 line-clamp-1 group-hover:text-blue-600">{video.title}</p>
                </div>
              ))}
           </div>
        </div>

      </main>
    </div>
  );
}