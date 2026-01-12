"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import { ArrowLeft, Loader2, PlayCircle, Flame, History, Lock } from "lucide-react";
import { searchService } from "../../../services/searchService";
import { userService } from "../../../services/userService";
import VideoCard from "../../../components/video/VideoCard";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q");
  const viewMode = searchParams.get("view");
  
  const router = useRouter();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState("top"); 
  const [data, setData] = useState({ videos: [], users: [] }); 
  const [loading, setLoading] = useState(false);
  const [isTrending, setIsTrending] = useState(false);

  const [openCommentVideoId, setOpenCommentVideoId] = useState(null);
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);

  // --- FETCH DATA ---
  useEffect(() => {
    if (activeTab === 'watched' && !user) return;

    const fetchData = async () => {
      if (viewMode === 'feed' && data.videos.length > 0) return;
      
      setLoading(true);
      try {
        // CASE 1: Lấy lịch sử xem (Tab Đã xem)
        if (activeTab === 'watched') {
            setIsTrending(false);
            const res = await userService.getWatchHistory(1, 20);
            if (res.success) {
                setData({ videos: res.data.videos || [], users: [] });
            }
        }
        // CASE 2: Có từ khóa tìm kiếm
        else if (query) {
            setIsTrending(false);
            let type = "all";
            if (activeTab === "users") type = "user";
            if (activeTab === "videos") type = "video";

            const res = await searchService.search(query, type);
            if (res.success) {
                setData(res.data); 
            }
        } 
        // CASE 3: Mặc định (Trending)
        else {
            setIsTrending(true);
            const res = await searchService.getTrending(20);
            if (res.success) {
                setData({ 
                    videos: res.data || [], 
                    users: [] 
                });
            }
        }
      } catch (error) {
        console.error("Search Page Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [query, activeTab, viewMode, user]);

  // --- HÀM HELPER XỬ LÝ DATA ---
  const transformVideoData = (video) => {
    const isPhotoMode = video.images && Array.isArray(video.images) && video.images.length > 0;
    
    let videoUrl = video.video_url || video.fileUrl || video.url || video.secure_url || "";
    let thumbnailUrl = video.thumbnail_url || video.thumb_url || "";

    const isVideoUrl = (url) => {
        if (!url) return false;
        const videoExtensions = [".mp4", ".webm", ".mov", ".avi", ".mkv"];
        const lowerUrl = url.toLowerCase();
        return (
          videoExtensions.some((ext) => lowerUrl.includes(ext)) ||
          lowerUrl.includes("/video/") ||
          (lowerUrl.includes("cloudinary.com") && !lowerUrl.includes("/image/"))
        );
    };

    if (!isPhotoMode) {
      if (videoUrl && !isVideoUrl(videoUrl) && thumbnailUrl && isVideoUrl(thumbnailUrl)) {
        [videoUrl, thumbnailUrl] = [thumbnailUrl, videoUrl];
      }
    }

    const author = video.user || {};
    const authorId = author._id || author.id || video.user_id;
    const authorAvatar = author.avatar_url || author.avatar;

    return {
      id: video._id || video.id,
      userId: authorId,
      title: video.title || "Untitled Video",
      views: video.views_count || video.view_count || video.views || 0,
      videoUrl: videoUrl,
      imageUrl: thumbnailUrl || (isPhotoMode && video.images[0]?.url) || "",
      images: video.images || [],
      username: author.username || "User", 
      avatarUrl: authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authorId || 'guest'}`,
      caption: video.description || "",
      music: video.music || "Original sound",
      likes: video.likes_count || 0,
      comments: video.comments_count || 0,
      saves_count: video.saves_count || 0,
      shares: video.shares_count || 0,
      isLiked: video.is_liked || false,
      isSaved: video.is_saved || false,
      isFollowing: video.is_following || false,
      watchProgress: video.watch_progress || null 
    };
  };

  const handleVideoClick = (index) => {
    const contextParam = activeTab === 'watched' ? '&context=history' : '';
    const queryParam = query ? `q=${encodeURIComponent(query)}&` : ""; 
    router.push(`/search?${queryParam}view=feed&index=${index}${contextParam}`);
  };

  const handleBackToGrid = () => {
    if (query) {
        router.push(`/search?q=${encodeURIComponent(query)}`);
    } else {
        router.push(`/search`);
    }
  };

  // --- RENDER GIAO DIỆN FEED ---
  if (viewMode === 'feed') {
    const feedVideos = data.videos.map(transformVideoData);

    if (feedVideos.length === 0 && !loading) {
       return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center bg-white">
            <Loader2 className="animate-spin mb-2 text-gray-500"/>
            <button onClick={handleBackToGrid} className="text-sm font-semibold text-gray-900 hover:underline">
                Quay lại
            </button>
        </div>
       );
    }

    return (
      <div className="w-full flex flex-col items-center">
        
        <div className="w-full sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center gap-3">
            <button
              onClick={handleBackToGrid}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-900"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="flex flex-col">
                <p className="text-xs text-gray-500">
                    {activeTab === 'watched' ? "Lịch sử xem" : (query ? "Kết quả tìm kiếm cho" : "Đang xem")}
                </p>
                <p className="text-sm font-bold text-gray-900 max-w-[200px] truncate">
                    {activeTab === 'watched' ? "Video đã xem" : (query ? `"${query}"` : "Video thịnh hành")}
                </p>
            </div>
        </div>

        <div className="w-full flex flex-col items-center">
            {feedVideos.map((video, index) => (
                <div key={video.id || index} className="w-full h-full snap-start">
                     <VideoCard
                        data={video}
                        isCommentOpen={openCommentVideoId === video.id}
                        setIsCommentOpen={(isOpen) => setOpenCommentVideoId(isOpen ? video.id : null)}
                        isGlobalMuted={isGlobalMuted}
                        setIsGlobalMuted={setIsGlobalMuted}
                        isLoggedIn={!!user}
                        currentUser={user ? {
                            id: user.id,
                            username: user.username || user.email?.split('@')[0] || "User",
                            avatarUrl: user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`
                        } : null}
                     />
                </div>
            ))}
        </div>
      </div>
    );
  }
  
  // --- GIAO DIỆN GRID  ---
  return (
    <div className="w-full bg-white min-h-screen font-sans">
      
      <header className="sticky top-0 bg-white z-20 px-4 md:px-8 py-3 flex justify-between items-center border-b border-gray-200 shadow-sm">
         <div className="flex items-center gap-3 flex-1 min-w-0">
            <button 
              onClick={() => router.back()} 
              className="md:hidden p-2 bg-gray-100 hover:bg-gray-200 rounded-full flex-shrink-0 transition-colors text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-lg md:text-xl font-bold truncate flex items-center gap-2">
               {activeTab === 'watched' ? (
                 <><History className="text-gray-700" size={24} /> Đã xem</>
               ) : query ? (
                 <>Kết quả cho: <span className="text-gray-500">"{query}"</span></>
               ) : (
                 <><Flame className="text-red-500" size={24} fill="currentColor" /> Xu hướng</>
               )}
            </h1>
         </div>
      </header>

      <main className="mt-6 px-4 md:px-8 lg:px-10 max-w-7xl mx-auto pb-10">
        <div className="flex gap-8 border-b border-gray-200 mb-6 text-sm font-semibold overflow-x-auto no-scrollbar">
            {['top', 'users', 'videos', 'watched'].map(tab => {
                let label = "Tất Cả";
                if(tab === 'users') label = "Tài khoản";
                if(tab === 'videos') label = "Video";
                if(tab === 'watched') label = "Đã xem";

                if (!query && (tab === 'users' || tab === 'videos' || tab === 'top')) {
                   if (tab === 'top') label = "Xu hướng"; 
                   else return null; 
                }

                return (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-2 capitalize transition-colors whitespace-nowrap ${
                            activeTab === tab 
                            ? 'border-b-2 border-black text-black' 
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        {label}
                    </button>
                )
            })}
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
             <Loader2 className="animate-spin text-red-500" size={32} />
          </div>
        ) : (
          <div className="space-y-8">
             
             {/* --- VIEW: WATCH HISTORY (YÊU CẦU ĐĂNG NHẬP) --- */}
             {activeTab === 'watched' && (
                !user ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                        <Lock size={48} className="mb-4 text-gray-300" />
                        <p className="font-semibold text-lg text-gray-700">Đăng nhập để xem lịch sử</p>
                        <p className="text-sm mb-6">Quản lý và xem lại các video bạn đã xem</p>
                        <button 
                            onClick={() => router.push('/login')}
                            className="px-6 py-2 bg-[#FE2C55] text-white rounded-md font-semibold hover:bg-[#e62a4d] transition-colors"
                        >
                            Đăng nhập ngay
                        </button>
                    </div>
                ) : data.videos.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        <History size={48} className="mx-auto mb-4 opacity-50" />
                        <p>Bạn chưa xem video nào gần đây</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {data.videos.map((video, index) => (
                            <div 
                              key={video._id || index} 
                              className="relative aspect-[9/16] bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                              onClick={() => handleVideoClick(index)}
                            >
                              {video.thumbnail_url ? (
                                <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                              ) : (
                                 <video src={video.video_url} className="w-full h-full object-cover" />
                              )}
                              
                              {/* Overlay Gradient */}
                              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                              
                              {/* Play Count */}
                              <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                                 <PlayCircle size={18} />
                                 <span className="text-sm font-semibold">{video.views_count || 0}</span>
                              </div>

                              {/* [NEW] Watch Progress Bar (nếu có) */}
                              {video.watch_progress && (
                                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600/50">
                                      <div 
                                        className="h-full bg-red-500" 
                                        style={{ width: `${Math.min(video.watch_progress.percentage || 0, 100)}%` }} 
                                      />
                                  </div>
                              )}
                              
                              {/* Title overlay cho History */}
                              <div className="absolute bottom-8 left-2 right-2 text-white text-xs font-medium line-clamp-2 drop-shadow-md">
                                  {video.title}
                              </div>
                            </div>
                        ))}
                    </div>
                )
             )}

             {/* --- VIEW: SEARCH RESULTS - USERS --- */}
             {query && (activeTab === 'top' || activeTab === 'users') && activeTab !== 'watched' && data.users && data.users.length > 0 && (
               <div className="space-y-4">
                 {activeTab === 'top' && <h3 className="font-bold text-lg">Tài khoản</h3>}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {data.users.map(u => (
                     <div key={u.user_id || u.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer" onClick={() => router.push(`/profile/${u.user_id || u.id}`)}>
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 border border-gray-300">
                           <img src={u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`} alt={u.username} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <h4 className="font-bold truncate">{u.display_name || u.username}</h4>
                           <p className="text-sm text-gray-500 truncate">@{u.username} • {u.follower_count || 0} followers</p>
                        </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}

             {/* --- VIEW: SEARCH RESULTS - VIDEOS & TRENDING --- */}
             {(activeTab === 'top' || activeTab === 'videos' || isTrending) && activeTab !== 'watched' && data.videos && data.videos.length > 0 && (
                <div className="space-y-4">
                  {(activeTab === 'top' && query) && <h3 className="font-bold text-lg">Video</h3>}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {data.videos.map((video, index) => (
                        <div 
                          key={video._id} 
                          className="relative aspect-[9/16] bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                          onClick={() => handleVideoClick(index)}
                        >
                          {video.thumbnail_url ? (
                            <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          ) : (
                             <video src={video.video_url} className="w-full h-full object-cover" />
                          )}
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                          <div className="absolute bottom-2 left-2 flex items-center gap-2 text-white drop-shadow">
                             <PlayCircle size={18} />
                             <span className="text-sm font-semibold">{video.views_count || 0}</span>
                          </div>
                          
                          {/* Chỉ hiện tiêu đề khi là Trending để kích thích click */}
                          {isTrending && (
                              <div className="absolute bottom-8 left-2 right-2 text-white text-xs font-medium line-clamp-2 drop-shadow-md">
                                  {video.title}
                              </div>
                          )}
                        </div>
                    ))}
                  </div>
                </div>
             )}
             
             {/* EMPTY STATE */}
             {activeTab !== 'watched' && (!data.videos?.length && !data.users?.length) && (
               <div className="text-center py-20 text-gray-500">
                  <p>{query ? `Không tìm thấy kết quả nào cho "${query}"` : "Chưa có video thịnh hành nào"}</p>
               </div>
             )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen">Đang tải...</div>}>
      <SearchContent />
    </Suspense>
  );
}