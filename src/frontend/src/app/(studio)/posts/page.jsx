"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { postService } from "../../../services/postService";
import { 
  Search, 
  Eye, 
  Heart, 
  MessageCircle, 
  MoreHorizontal, 
  Lock, 
  Globe, 
  Users,
  PenSquare,
  ExternalLink,
  Trash2,
  Filter,
  Loader2,
  AlertCircle
} from "lucide-react";

// Helper hiển thị icon quyền riêng tư
const PrivacyIcon = ({ type }) => {
  switch (type) {
    case "public": return <div className="flex items-center gap-1 text-gray-600"><Globe size={14} /> <span>Mọi người</span></div>;
    case "followers": return <div className="flex items-center gap-1 text-gray-600"><Users size={14} /> <span>Người theo dõi</span></div>;
    case "private": return <div className="flex items-center gap-1 text-gray-600"><Lock size={14} /> <span>Riêng tư</span></div>;
    default: return <div className="flex items-center gap-1 text-gray-600"><Globe size={14} /> <span>Mọi người</span></div>;
  }
};

// Helper format duration từ seconds sang mm:ss
const formatDuration = (seconds) => {
  if (!seconds || seconds === 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function PostsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all"); // all, published, draft
  const [searchQuery, setSearchQuery] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Fetch bài đăng từ API
  useEffect(() => {
    const fetchPosts = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Gọi API lấy bài đăng của user
        const response = await postService.getUserPosts(user.id, {
          page: 1,
          limit: 100, // Lấy nhiều để hiển thị tất cả
        });
        
        console.log("Posts fetched:", response);
        
        // Transform data để match với UI
        const transformedPosts = response.data.posts.map(post => ({
          id: post._id,
          title: post.title,
          thumbnail: post.thumbnail_url || post.video_url,
          createdAt: post.createdAt,
          duration: formatDuration(post.duration),
          privacy: post.privacy || "public",
          stats: {
            views: post.views_count || 0,
            likes: post.likes_count || 0,
            comments: post.comments_count || 0,
          },
          status: post.is_deleted ? "draft" : "published", // Tạm thời dùng is_deleted để phân biệt
        }));
        
        setPosts(transformedPosts);
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError(err.response?.data?.message || err.message || "Lỗi tải bài đăng");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [user]);

  // Logic lọc bài viết (Client-side filtering)
  const filteredPosts = posts.filter((post) => {
    // 1. Lọc theo tab
    if (activeTab === "published" && post.status !== "published") return false;
    if (activeTab === "draft" && post.status !== "draft") return false;

    // 2. Lọc theo search
    if (searchQuery && !post.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    return true;
  });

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

      {/* --- MAIN CONTENT CARD --- */}
      <main className="mt-8 px-6 lg:px-10 max-w-7xl mx-auto pb-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[600px] flex flex-col ">
          
          {/* 1. TABS NAVIGATION */}
          <div className="flex border-b border-gray-200 px-6 pt-4">
            {[
              { id: "all", label: `Tất cả (${posts.length})` },
              { id: "published", label: `Đã đăng (${posts.filter(p => p.status === 'published').length})` },
              { id: "draft", label: `Bản nháp (${posts.filter(p => p.status === 'draft').length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`mr-8 pb-4 text-sm font-semibold transition-all relative ${
                  activeTab === tab.id ? "text-[#FE2C55]" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#FE2C55] rounded-t-full"></span>
                )}
              </button>
            ))}
          </div>

          {/* 2. FILTER & SEARCH BAR */}
          <div className="p-4 flex flex-col sm:flex-row justify-between gap-4 items-center">
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
                  <Filter size={16} /> Lọc
              </button>
            </div>

            <div className="relative w-full sm:w-80">
              <input 
                type="text" 
                placeholder="Tìm kiếm bài viết..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-300 rounded-md text-sm outline-none transition-all"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>

          {/* 3. DATA TABLE */}
          <div className="flex-1 overflow-x-auto">
            {loading ? (
              // Loading State
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="animate-spin text-[#FE2C55] mb-4" size={40} />
                <p className="text-gray-500">Đang tải bài đăng...</p>
              </div>
            ) : error ? (
              // Error State
              <div className="flex flex-col items-center justify-center py-20">
                <AlertCircle className="text-red-500 mb-4" size={40} />
                <p className="text-gray-700 font-medium mb-2">Lỗi tải bài đăng</p>
                <p className="text-gray-500 text-sm mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-[#FE2C55] text-white rounded-lg hover:bg-[#FE2C55]/90 transition-colors"
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium w-[40%]">Bài đăng</th>
                  <th className="px-4 py-4 font-medium text-center">Riêng tư</th>
                  <th className="px-4 py-4 font-medium text-center">Lượt xem</th>
                  <th className="px-4 py-4 font-medium text-center">Thích</th>
                  <th className="px-4 py-4 font-medium text-center">Bình luận</th>
                  <th className="px-6 py-4 font-medium text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredPosts.length > 0 ? (
                  filteredPosts.map((post) => (
                    <tr key={post.id} className="group hover:bg-gray-50 transition-colors">
                      {/* Cột 1: Thông tin bài viết */}
                      <td className="px-6 py-3">
                        <div className="flex gap-3 items-start">
                          <div className="relative w-16 h-24 bg-gray-200 rounded-md overflow-hidden flex-shrink-0 border border-gray-200">
                            <img 
                              src={post.thumbnail} 
                              alt={post.title} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <span className="absolute bottom-1 right-1 text-[10px] font-bold text-white bg-black/40 px-1 rounded">
                              {post.duration}
                            </span>
                          </div>
                          <div className="flex flex-col justify-between h-24 py-1">
                            <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug max-w-[280px]">
                              {post.title || "Không có tiêu đề"}
                            </p>
                            <div className="text-xs text-gray-400">
                              <p>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</p>
                              {post.status === 'draft' && <span className="text-amber-600 font-medium bg-amber-50 px-1.5 py-0.5 rounded mt-1 inline-block">Bản nháp</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Cột 2: Privacy */}
                      <td className="px-4 py-3 text-center text-sm">
                        <div className="flex justify-center">
                          <div className="px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 cursor-pointer transition-colors inline-block">
                              <PrivacyIcon type={post.privacy} />
                          </div>
                        </div>
                      </td>

                      {/* Cột 3,4,5: Stats */}
                      <td className="px-4 py-3 text-center text-sm text-gray-600 font-medium">
                        {post.stats.views.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600 font-medium">
                        {post.stats.likes.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600 font-medium">
                        {post.stats.comments.toLocaleString()}
                      </td>

                      {/* Cột 6: Actions */}
                      <td className="px-6 py-3 text-right">
                        <div className="flex justify-end gap-2 text-gray-500">
                          {/* Nút Edit - chỉ hiển thị cho bài đã published */}
                          {post.status === "published" ? (
                            <button 
                              onClick={() => router.push(`/post/${post.id}/edit`)}
                              className="p-2 hover:bg-white hover:text-[#FE2C55] hover:shadow-sm rounded-full transition-all" 
                              title="Chỉnh sửa"
                            >
                              <PenSquare size={18} />
                            </button>
                          ) : (
                            <button 
                              className="p-2 text-gray-300 cursor-not-allowed rounded-full" 
                              title="Chỉ có thể chỉnh sửa bài đã đăng"
                              disabled
                            >
                              <PenSquare size={18} />
                            </button>
                          )}
                          <button 
                            onClick={() => router.push(`/post/${post.id}`)}
                            className="p-2 hover:bg-white hover:text-blue-500 hover:shadow-sm rounded-full transition-all" 
                            title="Xem bài viết"
                          >
                            <ExternalLink size={18} />
                          </button>
                          <button className="p-2 hover:bg-white hover:text-gray-900 hover:shadow-sm rounded-full transition-all">
                            <MoreHorizontal size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-20 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <Search size={40} className="text-gray-200" />
                        <p>Không tìm thấy bài viết nào.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            )}
          </div>

          {/* FOOTER PAGINATION (Placeholder) */}
          {!loading && !error && filteredPosts.length > 0 && (
            <div className="border-t border-gray-100 p-4 flex justify-end text-sm text-gray-500">
              <span className="mr-4">Hiển thị 1 - {filteredPosts.length} trong số {filteredPosts.length}</span>
              <div className="flex gap-2">
                  <button className="px-2 disabled:opacity-50" disabled>&lt;</button>
                  <button className="px-2 text-black font-bold">1</button>
                  <button className="px-2">&gt;</button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}