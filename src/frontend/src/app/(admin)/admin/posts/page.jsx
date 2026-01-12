"use client";
import { useState, useEffect } from "react";
import { Search, MoreHorizontal, Eye } from "lucide-react";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";
import adminService from "@/services/adminService";
import PostViewModal from "@/components/admin/PostViewModal";

function PostsManagementContent() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadPosts();
  }, [pagination.page, statusFilter]);

  const loadPosts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await adminService.getPosts({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
        sortBy: "-createdAt",
      });

      if (response.success) {
        setPosts(response.data.posts || []);
        setPagination({
          page: response.data.page || 1,
          limit: response.data.limit || 20,
          total: response.data.total || 0,
          pages: response.data.pages || 0,
        });
      }
    } catch (err) {
      setError(err.message || "Lỗi khi tải danh sách bài viết");
      console.error("Load posts error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadPosts();
  };

  const handleDeletePost = async (postId) => {
    const reason = prompt("Nhập lý do xóa bài viết:");
    if (!reason) return;

    try {
      await adminService.deletePost(postId, reason);
      loadPosts();
      alert("Đã xóa bài viết thành công");
    } catch (err) {
      alert(err.message || "Lỗi khi xóa bài viết");
    }
  };

  const handleViewPost = (postId) => {
    setSelectedPostId(postId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPostId(null);
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Quản lý bài đăng</h1>
        <p className="text-gray-600 mt-2">
          Tổng số bài viết: <strong>{pagination.total}</strong>
        </p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        {/* Status Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "all"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setStatusFilter("public")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "public"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Công khai
          </button>
          <button
            onClick={() => setStatusFilter("private")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "private"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Riêng tư
          </button>
          <button
            onClick={() => setStatusFilter("deleted")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "deleted"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Đã xóa
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative w-full md:w-[320px]">
          <input
            type="text"
            placeholder="Tìm kiếm bài viết"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-200/60 rounded-full text-sm outline-none focus:ring-2 focus:ring-gray-300 transition-all text-gray-800"
          />
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />
        </form>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-800">
                  ID
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800">
                  Nội dung
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800">
                  Tác giả
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800">
                  Lượt xem
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800">
                  Ngày tạo
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800">
                  Trạng thái
                </th>
                <th className="py-4 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-gray-500">
                    Không có bài viết nào
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr
                    key={post._id}
                    className="border-b border-gray-50 hover:bg-gray-50/50"
                  >
                    <td className="py-3 px-6 text-sm text-gray-900">
                      #{post._id.slice(-6)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="max-w-md">
                        <p className="text-sm text-gray-900 line-clamp-2">
                          {post.caption || "Không có mô tả"}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      User #{post.user_id}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {post.view_count || 0}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {new Date(post.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          post.is_deleted
                            ? "bg-red-100 text-red-800"
                            : post.privacy === "public"
                            ? "bg-green-100 text-green-800"
                            : post.privacy === "followers"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {post.is_deleted
                          ? "Đã xóa"
                          : post.privacy === "public"
                          ? "Công khai"
                          : post.privacy === "followers"
                          ? "Follower"
                          : "Riêng tư"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleViewPost(post._id)}
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye size={18} />
                        </button>
                        <div className="relative group">
                          <button className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                            <MoreHorizontal size={20} />
                          </button>
                          <div className="hidden group-hover:block absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                            <button
                              onClick={() => handleDeletePost(post._id)}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                            >
                              Xóa bài viết
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Trang {pagination.page} / {pagination.pages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                }
                disabled={pagination.page === 1}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
              >
                Trước
              </button>
              <button
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                }
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Post View Modal */}
      <PostViewModal
        postId={selectedPostId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default function PostsManagement() {
  return (
    <AdminProtectedRoute>
      <PostsManagementContent />
    </AdminProtectedRoute>
  );
}
