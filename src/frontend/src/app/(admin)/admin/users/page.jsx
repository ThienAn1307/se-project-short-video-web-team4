"use client";
import { useState, useEffect } from "react";
import { Search, Lock, LockOpen, User } from "lucide-react";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";
import adminService from "@/services/adminService";

function UserManagementContent() {
  const [users, setUsers] = useState([]);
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

  useEffect(() => {
    loadUsers();
  }, [pagination.page, statusFilter]);

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await adminService.getUsers({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
      });

      if (response.success) {
        setUsers(response.data.users || []);
        setPagination({
          page: response.data.page || 1,
          limit: response.data.limit || 20,
          total: response.data.total || 0,
          pages: response.data.pages || 0,
        });
      }
    } catch (err) {
      setError(err.message || "Lỗi khi tải danh sách người dùng");
      console.error("Load users error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadUsers();
  };

  const handleBanUser = async (userId) => {
    const reason = prompt("Nhập lý do khóa tài khoản:");
    if (!reason) return;

    try {
      await adminService.banUser(userId, reason);
      loadUsers();
      alert("Đã khóa tài khoản thành công");
    } catch (err) {
      alert(err.message || "Lỗi khi khóa tài khoản");
    }
  };

  const handleUnbanUser = async (userId) => {
    if (!confirm("Bạn có chắc muốn mở khóa tài khoản này?")) return;

    try {
      await adminService.unbanUser(userId);
      loadUsers();
      alert("Đã mở khóa tài khoản thành công");
    } catch (err) {
      alert(err.message || "Lỗi khi mở khóa tài khoản");
    }
  };

  const renderStatus = (user) => {
    const isBanned = user.is_banned;
    const colorClass = isBanned ? "text-rose-500" : "text-green-500";
    const statusText = isBanned ? "Đã khóa" : "Đang hoạt động";

    return (
      <div
        className={`flex flex-col items-end text-sm font-medium ${colorClass}`}
      >
        <span>{statusText}</span>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Header Title */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Quản lý tài khoản</h1>
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
          <User size={24} className="text-gray-600" />
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        {/* Tabs Filter */}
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
            onClick={() => setStatusFilter("active")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "active"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Đang hoạt động
          </button>
          <button
            onClick={() => setStatusFilter("inactive")}
            className={`px-4 py-1.5 border rounded text-sm font-medium transition-colors ${
              statusFilter === "inactive"
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Đã khóa
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative w-full md:w-[320px]">
          <input
            type="text"
            placeholder="Tìm kiếm theo username hoặc email"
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

      {/* Table Container */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            {/* Table Header */}
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-800 w-[30%]">
                  User Profile
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[25%]">
                  Email
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">
                  Chỉ số
                </th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">
                  Ngày tham gia
                </th>
                <th className="py-4 px-6 text-right text-sm font-bold text-gray-800 w-[15%]">
                  Trạng thái
                </th>
                <th className="py-4 px-4 w-[5%]"></th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    Không có người dùng nào
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.user_id}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-none"
                  >
                    {/* User Profile */}
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                          <img
                            src={
                              user.avatar_url ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
                            }
                            alt={user.display_name || user.username}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-900">
                            {user.display_name || user.username}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">
                            @{user.username}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-700">
                        {user.email || "Không có"}
                      </span>
                    </td>

                    {/* Chỉ số */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col text-sm">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-gray-800">
                            Followers:
                          </span>
                          <span className="text-gray-600">
                            {user.follower_count || 0}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Ngày tham gia */}
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-700 font-medium">
                        {new Date(user.created_at).toLocaleDateString("vi-VN")}
                      </span>
                    </td>

                    {/* Trạng thái */}
                    <td className="py-3 px-6 text-right">
                      {renderStatus(user)}
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-center">
                      {user.is_banned ? (
                        <button
                          onClick={() => handleUnbanUser(user.user_id)}
                          className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition-colors flex items-center gap-1.5 mx-auto"
                          title="Mở khóa tài khoản"
                        >
                          <LockOpen size={18} />
                          <span className="text-sm font-medium">Mở khóa</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBanUser(user.user_id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors flex items-center gap-1.5 mx-auto"
                          title="Khóa tài khoản"
                        >
                          <Lock size={18} />
                          <span className="text-sm font-medium">Khóa</span>
                        </button>
                      )}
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
              Trang {pagination.page} / {pagination.pages} - Tổng{" "}
              {pagination.total} người dùng
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                }
                disabled={pagination.page === 1}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trước
              </button>
              <button
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                }
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UserManagement() {
  return (
    <AdminProtectedRoute>
      <UserManagementContent />
    </AdminProtectedRoute>
  );
}
