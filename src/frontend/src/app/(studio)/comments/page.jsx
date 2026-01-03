"use client";

import React from 'react';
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
  Search,
  Filter,
  ChevronDown,
  User,
  ListFilter,
  Calendar,
  Users
} from 'lucide-react';


// Component Nút Lọc (Filter Button)
const FilterButton = ({ icon, label }) => (
  <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors">
    {icon && <span className="text-gray-500">{icon}</span>}
    <span>{label}</span>
  </button>
);

export default function CommentsPage() {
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

      {/* Main Content */}
      <main className="mt-8 max-w-7xl mx-auto space-y-6 lg:px-10">
        
        {/* Toolbar: Filters & Search */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          
          {/* Group Filter Buttons */}
          <div className="flex flex-wrap items-center gap-3">
             <FilterButton icon={<ListFilter size={16}/>} label="Tất cả bình luận" />
             <FilterButton icon={<Users size={16}/>} label="Đăng bởi tất cả" />
             <FilterButton icon={<Filter size={16}/>} label="Số lượng follower" />
             <FilterButton icon={<Calendar size={16}/>} label="Ngày bình luận" />
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input 
              type="text"
              placeholder="Tìm kiếm bình luận hoặc người dùng" 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:border-gray-400 text-gray-700 placeholder-gray-400"
            />
          </div>
        </div>

        {/* Content Area: Empty State */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 min-h-[600px] flex flex-col items-center justify-center p-8">
            <div className="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center mb-4 relative">
                <div className="w-16 h-2 bg-gray-200 rounded absolute top-8 left-4"></div>
                <div className="w-10 h-2 bg-gray-200 rounded absolute top-12 left-4"></div>
                <MessageSquare size={40} className="text-gray-300" />
            </div>
            
            <h3 className="text-gray-400 font-medium text-lg">Chưa có bình luận nào</h3>
            <p className="text-gray-300 text-sm mt-1">Bình luận mới sẽ xuất hiện tại đây</p>
        </div>

      </main>
    </div>
  );
}