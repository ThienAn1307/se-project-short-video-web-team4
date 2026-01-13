"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { studioService } from "../../../services/studioService";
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
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
  Info,
} from "lucide-react";

// Helper hiển thị icon quyền riêng tư
const PrivacyIcon = ({ type }) => {
  switch (type) {
    case "public":
      return (
        <div className="flex items-center gap-1 text-gray-600">
          <Globe size={14} /> <span>Mọi người</span>
        </div>
      );
    case "followers":
      return (
        <div className="flex items-center gap-1 text-gray-600">
          <Users size={14} /> <span>Người theo dõi</span>
        </div>
      );
    case "private":
      return (
        <div className="flex items-center gap-1 text-gray-600">
          <Lock size={14} /> <span>Riêng tư</span>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-1 text-gray-600">
          <Globe size={14} /> <span>Mọi người</span>
        </div>
      );
  }
};

// Helper format duration từ seconds sang mm:ss
const formatDuration = (seconds) => {
  if (!seconds || seconds === 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

export default function PostsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all"); // all, published, scheduled, deleted
  const [searchQuery, setSearchQuery] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Tab counts state
  const [tabCounts, setTabCounts] = useState({
    all: 0,
    published: 0,
    scheduled: 0,
    deleted: 0,
  });

  // Filter state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedPrivacy, setSelectedPrivacy] = useState(""); // "", "public", "followers", "private"
  const [sortBy, setSortBy] = useState("createdAt"); // "createdAt", "views", "likes"
  const [sortOrder, setSortOrder] = useState("desc"); // "asc", "desc"

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
    privacy: "public",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Fetch counts for all tabs (chỉ fetch 1 lần khi component mount)
  useEffect(() => {
    const fetchTabCounts = async () => {
      if (!user?.id) return;

      try {
        // Fetch count cho từng tab
        const [allCount, publishedCount, scheduledCount, deletedCount] =
          await Promise.all([
            studioService
              .getStudioPosts({ page: 1, limit: 1 })
              .then((r) => r.pagination.totalItems),
            studioService
              .getStudioPosts({ page: 1, limit: 1, status: "published" })
              .then((r) => r.pagination.totalItems),
            studioService
              .getStudioPosts({ page: 1, limit: 1, status: "scheduled" })
              .then((r) => r.pagination.totalItems),
            studioService
              .getStudioPosts({ page: 1, limit: 1, status: "deleted" })
              .then((r) => r.pagination.totalItems),
          ]);

        setTabCounts({
          all: allCount,
          published: publishedCount,
          scheduled: scheduledCount,
          deleted: deletedCount,
        });
      } catch (err) {
        console.error("Error fetching tab counts:", err);
      }
    };

    fetchTabCounts();
  }, [user]);

  // Fetch bài đăng từ API
  useEffect(() => {
    const fetchPosts = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = {
          page: currentPage,
          limit: itemsPerPage,
          sortBy,
          sortOrder,
        };

        // Add filters
        if (activeTab !== "all") {
          params.status = activeTab; // published, draft, scheduled
        }

        if (selectedPrivacy) {
          params.privacy = selectedPrivacy;
        }

        if (searchQuery.trim()) {
          params.search = searchQuery.trim();
        }

        // Gọi API lấy bài đăng của user
        const response = await studioService.getStudioPosts(params);

        // console.log("Posts fetched:", response);

        // Transform data để match với UI
        const transformedPosts = response.posts.map((post) => ({
          id: post._id,
          title: post.title,
          description: post.description || "",
          thumbnail: post.thumbnail_url || post.video_url,
          createdAt: post.createdAt,
          duration: formatDuration(post.duration),
          privacy: post.privacy || "public",
          edit_count: post.edit_count || 0,
          stats: {
            views: post.views_count || 0,
            likes: post.likes_count || 0,
            comments: post.comments_count || 0,
          },
          status: post.status, // 'published', 'draft', 'scheduled'
        }));

        setPosts(transformedPosts);
        setTotalPages(response.pagination.totalPages);
        setTotalItems(response.pagination.totalItems);
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError(
          err.response?.data?.message || err.message || "Lỗi tải bài đăng"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [
    user,
    currentPage,
    activeTab,
    selectedPrivacy,
    searchQuery,
    sortBy,
    sortOrder,
  ]);

  // Reset page khi thay đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedPrivacy, searchQuery, sortBy, sortOrder]);

  // Handle edit post
  const handleEditPost = (post) => {
    setEditingPost(post);
    setEditFormData({
      title: post.title || "",
      description: post.description || "",
      privacy: post.privacy || "public",
    });
    setSaveError(null);
    setShowEditModal(true);
  };

  // Handle delete post
  const handleDeletePost = async (post) => {
    if (
      !confirm(
        `Bạn có chắc chắn muốn xóa bài đăng "${post.title}"?\n\nHành động này không thể hoàn tác.`
      )
    ) {
      return;
    }

    try {
      await postService.deletePost(post.id);

      // Remove from local state
      setPosts(posts.filter((p) => p.id !== post.id));
      setTotalItems((prev) => prev - 1);

      // Update tab counts
      setTabCounts((prev) => ({
        ...prev,
        all: prev.all - 1,
        [post.status]: prev[post.status] - 1,
      }));

      alert("✅ Đã xóa bài đăng thành công!");
    } catch (err) {
      console.error("Error deleting post:", err);
      alert(`❌ ${err.response?.data?.message || "Lỗi xóa bài đăng"}`);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editFormData.title.trim()) {
      setSaveError("Tiêu đề không được để trống");
      return;
    }

    if (editFormData.title.length > 200) {
      setSaveError("Tiêu đề không được vượt quá 200 ký tự");
      return;
    }

    if (editFormData.description.length > 5000) {
      setSaveError("Mô tả không được vượt quá 5000 ký tự");
      return;
    }

    try {
      setSaving(true);
      setSaveError(null);

      // Check if title or description changed
      const titleChanged =
        editFormData.title.trim() !== (editingPost.title || "");
      const descriptionChanged =
        editFormData.description.trim() !== (editingPost.description || "");
      const privacyChanged =
        editFormData.privacy !== (editingPost.privacy || "public");

      // Check if user is trying to edit title/description but has no quota left
      if (
        (titleChanged || descriptionChanged) &&
        (editingPost.edit_count || 0) >= 3
      ) {
        setSaveError(
          "Bạn đã hết lượt chỉnh sửa tiêu đề và mô tả (3/3 lần). Chỉ có thể thay đổi quyền riêng tư."
        );
        setSaving(false);
        return;
      }

      // Prepare update data
      const updateData = {};

      // Privacy can always be changed (doesn't count toward edit limit)
      if (privacyChanged) {
        updateData.privacy = editFormData.privacy;
      }

      // Only include title and description if changed AND user still has edit quota
      if ((editingPost.edit_count || 0) < 3) {
        if (titleChanged) {
          updateData.title = editFormData.title.trim();
        }
        if (descriptionChanged) {
          updateData.description = editFormData.description.trim();
        }
      }

      // If nothing changed, don't call API
      if (Object.keys(updateData).length === 0) {
        setSaveError("Không có thay đổi nào để lưu.");
        setSaving(false);
        return;
      }

      const result = await postService.updatePost(editingPost.id, updateData);

      // Update local state with new data from server
      setPosts(
        posts.map((p) =>
          p.id === editingPost.id
            ? {
                ...p,
                title: result.data?.title || updateData.title || p.title,
                description:
                  result.data?.description ||
                  updateData.description ||
                  p.description,
                privacy:
                  result.data?.privacy || updateData.privacy || p.privacy,
                edit_count: result.data?.edit_count || p.edit_count,
              }
            : p
        )
      );

      // Close modal
      setShowEditModal(false);
      setEditingPost(null);

      alert("✅ Cập nhật bài đăng thành công!");
    } catch (err) {
      console.error("Error updating post:", err);
      const errorMsg =
        err.response?.data?.message || err.message || "Lỗi cập nhật bài đăng";
      setSaveError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
      {/* Header Profile */}
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
        <a
          href={user?.id ? `/profile/${user.id}` : "/login"}
          className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all"
        >
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
            <img
              src={
                user?.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${
                  user?.username || "user"
                }`
              }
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
              { id: "all", label: `Tất cả (${tabCounts.all})` },
              { id: "published", label: `Đã đăng (${tabCounts.published})` },
              {
                id: "scheduled",
                label: `Đã lên lịch (${tabCounts.scheduled})`,
              },
              { id: "deleted", label: `Đã xóa (${tabCounts.deleted})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`mr-8 pb-4 text-sm font-semibold transition-all relative ${
                  activeTab === tab.id
                    ? "text-[#FE2C55]"
                    : "text-gray-500 hover:text-gray-800"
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
              <button
                onClick={() => setShowFilterModal(!showFilterModal)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors relative"
              >
                <Filter size={16} /> Lọc
                {(selectedPrivacy || sortBy !== "createdAt") && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#FE2C55] rounded-full"></span>
                )}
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
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>
          </div>

          {/* FILTER MODAL */}
          {showFilterModal && (
            <div className="mx-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  Bộ lọc nâng cao
                </h3>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Privacy Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Quyền riêng tư
                  </label>
                  <select
                    value={selectedPrivacy}
                    onChange={(e) => setSelectedPrivacy(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:border-[#FE2C55]"
                  >
                    <option value="">Tất cả</option>
                    <option value="public">Mọi người</option>
                    <option value="followers">Người theo dõi</option>
                    <option value="private">Riêng tư</option>
                  </select>
                </div>

                {/* Sort By Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Sắp xếp theo
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:border-[#FE2C55]"
                  >
                    <option value="createdAt">Ngày tạo</option>
                    <option value="views">Lượt xem</option>
                    <option value="likes">Lượt thích</option>
                  </select>
                </div>

                {/* Sort Order Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Thứ tự
                  </label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:border-[#FE2C55]"
                  >
                    <option value="desc">Giảm dần</option>
                    <option value="asc">Tăng dần</option>
                  </select>
                </div>
              </div>

              {/* Reset Button */}
              {(selectedPrivacy ||
                sortBy !== "createdAt" ||
                sortOrder !== "desc") && (
                <button
                  onClick={() => {
                    setSelectedPrivacy("");
                    setSortBy("createdAt");
                    setSortOrder("desc");
                  }}
                  className="mt-3 text-sm text-[#FE2C55] hover:underline font-medium"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          )}

          {/* 3. DATA TABLE */}
          <div className="flex-1 overflow-x-auto">
            {loading ? (
              // Loading State
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2
                  className="animate-spin text-[#FE2C55] mb-4"
                  size={40}
                />
                <p className="text-gray-500">Đang tải bài đăng...</p>
              </div>
            ) : error ? (
              // Error State
              <div className="flex flex-col items-center justify-center py-20">
                <AlertCircle className="text-red-500 mb-4" size={40} />
                <p className="text-gray-700 font-medium mb-2">
                  Lỗi tải bài đăng
                </p>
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
                    <th className="px-4 py-4 font-medium text-center">
                      Riêng tư
                    </th>
                    <th className="px-4 py-4 font-medium text-center">
                      Lượt xem
                    </th>
                    <th className="px-4 py-4 font-medium text-center">Thích</th>
                    <th className="px-4 py-4 font-medium text-center">
                      Bình luận
                    </th>
                    <th className="px-6 py-4 font-medium text-right">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {posts.length > 0 ? (
                    posts.map((post) => (
                      <tr
                        key={post.id}
                        className="group hover:bg-gray-50 transition-colors"
                      >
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
                                <p>
                                  {new Date(post.createdAt).toLocaleDateString(
                                    "vi-VN"
                                  )}
                                </p>
                                {post.status === "scheduled" && (
                                  <span className="text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded mt-1 inline-block">
                                    Đã lên lịch
                                  </span>
                                )}
                                {post.status === "deleted" && (
                                  <span className="text-red-600 font-medium bg-red-50 px-1.5 py-0.5 rounded mt-1 inline-block">
                                    Đã xóa
                                  </span>
                                )}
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
                            {/* Nút View - chỉ cho xem nếu không phải deleted */}
                            <button
                              onClick={() => {
                                if (post.status !== "deleted") {
                                  router.push(`/post/${post.id}`);
                                }
                              }}
                              className={`p-2 rounded-full transition-all ${
                                post.status === "deleted"
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "hover:bg-white hover:text-blue-500 hover:shadow-sm"
                              }`}
                              title={
                                post.status === "deleted"
                                  ? "Bài đăng đã xóa"
                                  : "Xem bài viết"
                              }
                              disabled={post.status === "deleted"}
                            >
                              <ExternalLink size={18} />
                            </button>

                            {/* Nút Edit - chỉ hiển thị cho bài đã published và không bị xóa */}
                            {post.status === "published" ? (
                              <button
                                onClick={() => handleEditPost(post)}
                                className="p-2 hover:bg-white hover:text-[#FE2C55] hover:shadow-sm rounded-full transition-all"
                                title="Chỉnh sửa"
                              >
                                <PenSquare size={18} />
                              </button>
                            ) : (
                              <button
                                className="p-2 text-gray-300 cursor-not-allowed rounded-full"
                                title={
                                  post.status === "deleted"
                                    ? "Bài đăng đã xóa"
                                    : "Chỉ có thể chỉnh sửa bài đã đăng"
                                }
                                disabled
                              >
                                <PenSquare size={18} />
                              </button>
                            )}

                            {/* Nút Delete - disable nếu đã xóa */}
                            <button
                              onClick={() =>
                                post.status !== "deleted" &&
                                handleDeletePost(post)
                              }
                              className={`p-2 rounded-full transition-all ${
                                post.status === "deleted"
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "hover:bg-white hover:text-red-600 hover:shadow-sm"
                              }`}
                              title={
                                post.status === "deleted"
                                  ? "Đã xóa"
                                  : "Xóa bài đăng"
                              }
                              disabled={post.status === "deleted"}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-20 text-center text-gray-400"
                      >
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

          {/* FOOTER PAGINATION */}
          {!loading && !error && posts.length > 0 && (
            <div className="border-t border-gray-100 p-4 flex justify-between items-center text-sm text-gray-500">
              <span>
                Hiển thị {(currentPage - 1) * itemsPerPage + 1} -{" "}
                {Math.min(currentPage * itemsPerPage, totalItems)} trong số{" "}
                {totalItems}
              </span>
              <div className="flex gap-2 items-center">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>

                {/* Page numbers */}
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    // Show first 5 pages or pages around current page
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 rounded transition-colors ${
                          currentPage === pageNum
                            ? "bg-[#FE2C55] text-white font-bold"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 rounded transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* EDIT MODAL */}
      {showEditModal && editingPost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Chỉnh sửa bài đăng
              </h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingPost(null);
                  setSaveError(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveEdit} className="p-6">
              {/* Edit Count Info */}
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Lượt chỉnh sửa:</strong> {editingPost.edit_count || 0}{" "}
                  / 3 lần
                  {(editingPost.edit_count || 0) >= 3 && (
                    <span className="ml-2 text-red-600 font-semibold">
                      (Đã hết lượt chỉnh sửa tiêu đề & mô tả)
                    </span>
                  )}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  • Quyền riêng tư: Không giới hạn
                  <br />• Tiêu đề & Mô tả: Tối đa 3 lần chỉnh sửa
                </p>
              </div>

              {saveError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 font-medium">{saveError}</p>
                </div>
              )}

              {/* Title */}
              <div className="mb-4">
                <label
                  htmlFor="edit-title"
                  className="block text-sm font-semibold text-gray-900 mb-2"
                >
                  Tiêu đề <span className="text-red-500">*</span>
                  {(editingPost.edit_count || 0) >= 3 && (
                    <span className="ml-2 text-xs text-red-600">
                      (Không thể chỉnh sửa)
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  id="edit-title"
                  value={editFormData.title}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  disabled={saving || (editingPost.edit_count || 0) >= 3}
                  maxLength={200}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Nhập tiêu đề bài đăng"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editFormData.title.length} / 200 ký tự
                </p>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label
                  htmlFor="edit-description"
                  className="block text-sm font-semibold text-gray-900 mb-2"
                >
                  Mô tả
                  {(editingPost.edit_count || 0) >= 3 && (
                    <span className="ml-2 text-xs text-red-600">
                      (Không thể chỉnh sửa)
                    </span>
                  )}
                </label>
                <textarea
                  id="edit-description"
                  value={editFormData.description}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  disabled={saving || (editingPost.edit_count || 0) >= 3}
                  maxLength={5000}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Thêm mô tả cho bài đăng của bạn..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editFormData.description.length} / 5000 ký tự
                </p>
              </div>

              {/* Privacy */}
              <div className="mb-6">
                <label
                  htmlFor="edit-privacy"
                  className="block text-sm font-semibold text-gray-900 mb-2"
                >
                  Quyền riêng tư
                </label>
                <select
                  id="edit-privacy"
                  value={editFormData.privacy}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      privacy: e.target.value,
                    }))
                  }
                  disabled={saving}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="public">Công khai</option>
                  <option value="followers">Người theo dõi</option>
                  <option value="private">Riêng tư</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingPost(null);
                    setSaveError(null);
                  }}
                  disabled={saving}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#FE2C55] text-white font-semibold rounded-lg hover:bg-[#FE2C55]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
