"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from "../../../context/AuthContext";
import { studioService } from "../../../services/studioService";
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

const PostItem = ({ post }) => {
  // Format duration từ seconds sang MM:SS
  const formatDuration = (seconds) => {
    if (!seconds) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-4">
        <div className="w-12 h-16 rounded-md bg-gray-200 flex-shrink-0 relative overflow-hidden">
          {post.thumbnail_url ? (
            <img src={post.thumbnail_url} alt={post.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
          )}
          <div className="absolute bottom-1 right-1 text-[10px] text-white font-bold bg-black/50 px-1 rounded">
            {formatDuration(post.duration)}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{post.title || "Không có tiêu đề"}</p>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(post.createdAt).toLocaleDateString('vi-VN')}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-6 text-gray-400">
        <div className="flex flex-col items-center w-8">
          <Play size={16} />
          <span className="text-xs mt-1">{post.views_count || 0}</span>
        </div>
        <div className="flex flex-col items-center w-8">
          <Heart size={16} />
          <span className="text-xs mt-1">{post.likes_count || 0}</span>
        </div>
        <div className="flex flex-col items-center w-8">
          <MessageCircle size={16} />
          <span className="text-xs mt-1">{post.comments_count || 0}</span>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
export default function HomePage() {
  const [activeMetric, setActiveMetric] = useState('views');
  const [selectedDays, setSelectedDays] = useState(7);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  
  // State cho dữ liệu từ API
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentComments, setRecentComments] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);

  // Fetch dữ liệu khi component mount hoặc selectedDays thay đổi
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch tất cả dữ liệu song song
        const [statsData, postsData, commentsData, trendingData] = await Promise.all([
          studioService.getStudioStats(selectedDays),
          studioService.getRecentPosts(2),
          studioService.getRecentComments(5),
          studioService.getTrendingVideos(5)
        ]);

        setStats(statsData);
        setRecentPosts(postsData);
        setRecentComments(commentsData);
        setTrendingVideos(trendingData);
      } catch (error) {
        console.error("Error fetching studio data:", error);
        // Giữ nguyên UI với empty state nếu có lỗi
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user, selectedDays]);

  // Lấy metric value dựa trên activeMetric
  const getMetricValue = (metric) => {
    if (!stats) return { total: 0, change: 0 };
    
    switch(metric) {
      case 'views':
        return stats.metrics.videoViews;
      case 'profile':
        return stats.metrics.profileViews;
      case 'likes':
        return stats.metrics.likes;
      case 'comments':
        return stats.metrics.comments;
      case 'shares':
        return stats.metrics.shares;
      default:
        return { total: 0, change: 0 };
    }
  };

  // Lấy chart data dựa trên activeMetric
  const getChartData = () => {
    if (!stats || !stats.chartData) {
      // console.log('⚠️ No chart data available');
      return [];
    }
        
    return stats.chartData.map(day => {
      let value = 0;
      
      // Map activeMetric to correct field name in chartData
      switch(activeMetric) {
        case 'views':
          value = day.views || 0;
          break;
        case 'profile':
          value = day.profileViews || 0;
          break;
        case 'likes':
          value = day.likes || 0;
          break;
        case 'comments':
          value = day.comments || 0;
          break;
        case 'shares':
          value = day.shares || 0;
          break;
        default:
          value = 0;
      }
      
      return {
        date: day.date,
        value: value
      };
    });
  };

  return (
    <div className="w-full min-h-screen font-sans pb-20 bg-[#F8F8F8]">
      {/* Header */}
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
        <div className="relative flex items-center gap-4">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="text-sm text-gray-600 border border-gray-300 rounded px-3 py-1.5 flex items-center gap-2 hover:bg-gray-50"
          >
            {selectedDays} ngày qua <ChevronDown size={14} />
          </button>
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              {[7, 14, 30, 60].map(days => (
                <button
                  key={days}
                  onClick={() => {
                    setSelectedDays(days);
                    setShowDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${selectedDays === days ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
                >
                  {days} ngày
                </button>
              ))}
            </div>
          )}
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border border-gray-300 ml-4">
            <img
              src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`}
              alt={user?.display_name || "Hồ sơ"}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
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
               Likes <strong>{stats?.metrics?.likes?.total || 0}</strong> • Followers <strong>{stats?.userStats?.followers || 0}</strong> • Following <strong>{stats?.userStats?.following || 0}</strong>
             </p>
           </div>
        </div>

        {/* 2. Key Metrics Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
             <h2 className="text-lg font-bold text-gray-900">Số liệu chính</h2>
             <div className="relative">
               <button
                 onClick={() => setShowDropdown(!showDropdown)}
                 className="text-sm text-gray-600 border border-gray-300 rounded px-3 py-1.5 flex items-center gap-2 hover:bg-gray-50"
               >
                 {selectedDays} ngày qua <ChevronDown size={14} />
               </button>
               {showDropdown && (
                 <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                   {[7, 14, 30, 60].map(days => (
                     <button
                       key={days}
                       onClick={() => {
                         setSelectedDays(days);
                         setShowDropdown(false);
                       }}
                       className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${selectedDays === days ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
                     >
                       {days} ngày
                     </button>
                   ))}
                 </div>
               )}
             </div>
           </div>
           
           <div className="flex border-b border-gray-100">
             <MetricTab label="Video views" value={getMetricValue('views').total} subValue={`${getMetricValue('views').change >= 0 ? '+' : ''}${getMetricValue('views').change} (--)`} active={activeMetric === 'views'} onClick={() => setActiveMetric('views')} />
             <MetricTab label="Profile views" value={getMetricValue('profile').total} subValue={`${getMetricValue('profile').change >= 0 ? '+' : ''}${getMetricValue('profile').change} (--)`} active={activeMetric === 'profile'} onClick={() => setActiveMetric('profile')} />
             <MetricTab label="Likes" value={getMetricValue('likes').total} subValue={`${getMetricValue('likes').change >= 0 ? '+' : ''}${getMetricValue('likes').change} (--)`} active={activeMetric === 'likes'} onClick={() => setActiveMetric('likes')} />
             <MetricTab label="Comments" value={getMetricValue('comments').total} subValue={`${getMetricValue('comments').change >= 0 ? '+' : ''}${getMetricValue('comments').change} (--)`} active={activeMetric === 'comments'} onClick={() => setActiveMetric('comments')} />
             <MetricTab label="Shares" value={getMetricValue('shares').total} subValue={`${getMetricValue('shares').change >= 0 ? '+' : ''}${getMetricValue('shares').change} (--)`} active={activeMetric === 'shares'} onClick={() => setActiveMetric('shares')} />
           </div>

           <div className="h-64 w-full p-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData()}>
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
               {loading ? (
                 <div className="p-4 text-center text-gray-400">Đang tải...</div>
               ) : recentPosts.length > 0 ? (
                 recentPosts.map(post => <PostItem key={post._id} post={post} />)
               ) : (
                 <div className="p-4 text-center text-gray-400">Chưa có bài đăng nào</div>
               )}
            </div>
          </div>

          {/* Latest Comments */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
               <h2 className="text-lg font-bold text-gray-900">Bình luận gần đây</h2>
               <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal size={20}/></button>
            </div>
            <div>
               {loading ? (
                 <div className="p-4 text-center text-gray-400">Đang tải...</div>
               ) : recentComments.length > 0 ? (
                 <div className="w-full">
                   {recentComments.map(comment => (
                     <div key={comment._id} className="flex items-start gap-3 p-4 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors cursor-pointer" onClick={() => router.push(`/post/${comment.video?._id}`)}>
                       <div className="w-12 h-16 rounded-md bg-gray-200 flex-shrink-0 overflow-hidden">
                         {comment.video?.thumbnail_url ? (
                           <img src={comment.video.thumbnail_url} alt={comment.video.title} className="w-full h-full object-cover" />
                         ) : (
                           <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
                         )}
                       </div>
                       <div className="flex-1 min-w-0">
                         <p className="text-sm font-medium text-gray-900 truncate">{comment.video?.title || 'Không có tiêu đề'}</p>
                         <p className="text-sm text-gray-700 mt-1 line-clamp-2">{comment.content}</p>
                         <p className="text-xs text-gray-500 mt-1">
                           {comment.user?.username || 'Unknown'} • {new Date(comment.createdAt).toLocaleDateString('vi-VN')}
                         </p>
                       </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-4 text-center text-gray-400">Chưa có bình luận nào</div>
               )}
            </div>
          </div>
        </div>

        {/* 4. Trending Videos Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
           <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                Cảm hứng <ChevronDown size={18} className="-rotate-90"/>
              </h2>
              <div className="flex gap-4 text-sm font-semibold">
                 <span className="text-black border-b-2 border-black pb-1">Đang thịnh hành</span>
              </div>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {loading ? (
                <div className="col-span-5 text-center text-gray-400 py-4">Đang tải...</div>
              ) : trendingVideos.length > 0 ? (
                trendingVideos.map((video, index) => (
                  <div key={video._id} className="cursor-pointer group" onClick={() => router.push(`/post/${video._id}`)}>
                     <div className="aspect-[9/16] bg-gray-200 rounded-lg relative overflow-hidden mb-2">
                        {video.thumbnail_url ? (
                          <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
                        )}
                        <div className="absolute top-0 left-2 bg-yellow-400 text-black font-bold text-xs px-1.5 py-0.5 rounded-b shadow-sm">
                          {index + 1}
                        </div>
                        <div className="absolute bottom-2 left-2 text-white text-[10px] font-bold flex gap-2">
                           <span className="flex items-center gap-0.5">
                             <Play size={10} fill="white"/> {video.views_count >= 1000000 ? `${(video.views_count / 1000000).toFixed(1)}M` : video.views_count >= 1000 ? `${(video.views_count / 1000).toFixed(1)}K` : video.views_count}
                           </span>
                        </div>
                     </div>
                     <p className="text-xs font-semibold text-gray-800 line-clamp-1 group-hover:text-blue-600">{video.title}</p>
                  </div>
                ))
              ) : (
                <div className="col-span-5 text-center text-gray-400 py-4">Chưa có video trending</div>
              )}
           </div>
        </div>

      </main>
    </div>
  );
}