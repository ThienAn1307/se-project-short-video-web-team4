"use client";

import React from 'react';
import { useAuth } from "../../../context/AuthContext";
import { 
  MoreHorizontal,
  ChevronDown,
  User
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

// Dữ liệu giả lập cho biểu đồ
const dataViews = [
  { day: '1', views: 15 },
  { day: '2', views: 28 },
  { day: '3', views: 18 },
  { day: '4', views: 40 },
  { day: '5', views: 45 },
  { day: '6', views: 72 },
  { day: '7', views: 68 },
];

// Component Card Thống kê 
const StatCard = ({ title, value, trend }) => (
  <div className="flex flex-col">
    <div className="text-gray-500 text-sm mb-2 font-medium">{title}</div>
    <div className="text-3xl font-bold text-gray-800 mb-2">{value}</div>
    <div className="text-xs text-gray-500 flex items-center gap-1">
      <span className="text-green-500 font-medium">↗ {trend}</span>
      <span>So với 7 ngày trước</span>
    </div>
  </div>
);

// Component Hàng Video 
const VideoRow = ({ title, views, color }) => (
  <div className="flex items-center justify-between py-3 hover:bg-gray-50 rounded-md px-2 transition-colors cursor-pointer">
    <div className="flex items-center gap-3">
      <div className={`w-12 h-12 rounded-md ${color}`}></div>
      <div>
        <div className="text-sm font-medium text-gray-800 line-clamp-1">{title}</div>
        <div className="text-xs text-gray-500">{views} views</div>
      </div>
    </div>
    <button className="text-gray-400 hover:text-gray-600">
      <MoreHorizontal size={18} />
    </button>
  </div>
);

export default function AnalyticsPage() {
  const { user } = useAuth();

  return (
    <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
      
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

      {/* main content */}
      <main className="mt-8 max-w-7xl mx-auto space-y-6 lg:px-10">
        
        {/* Stats Grid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:divide-x md:divide-gray-200">
                
                <div className="md:pr-4"> 
                <StatCard title="Tổng lượt xem" value="5.2M" trend="+25%" />
                </div>

                <div className="md:px-4">
                <StatCard title="Lượt xem hồ sơ" value="120K" trend="+12%" />
                </div>

                <div className="md:px-4">
                <StatCard title="Lượt thích" value="8.5M" trend="+5%" />
                </div>

                <div className="md:pl-4">
                <StatCard title="Bình luận" value="45K" trend="+8%" />
                </div>

            </div>
        </div>

        {/* Charts & Top Videos Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[450px]">
          
          {/* Chart Area */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-800">Phân tích lượt xem</h3>
              <button className="flex items-center gap-1 text-sm border border-gray-300 px-3 py-1.5 rounded bg-white hover:bg-gray-50">
                7 ngày <ChevronDown size={14} />
              </button>
            </div>
            
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dataViews}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="views" 
                    stroke="#8b5cf6" 
                    strokeWidth={3} 
                    dot={{ fill: 'white', stroke: '#8b5cf6', strokeWidth: 2, r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Videos List */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Hiệu suất video hàng đầu</h3>
            <div className="space-y-1 overflow-y-auto pr-2">
               <VideoRow title="Review ứng dụng Top Top" views="15.8K" color="bg-gray-200" />
               <VideoRow title="Demo TopTop HCMUS" views="15.2K" color="bg-red-400" />
               <VideoRow title="Daily Vlog" views="12K" color="bg-green-500" />
               <VideoRow title="Mukbang cùng G4" views="10K" color="bg-blue-500" />
               <VideoRow title="Thử thách trễ deadline" views="8K" color="bg-purple-600" />
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}