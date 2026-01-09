"use client";
import { useState, useEffect } from "react";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";
import adminService from "@/services/adminService";

// Report statuses and reasons constants
const REPORT_STATUSES = [
  { value: "pending", label: "Chờ xử lý" },
  { value: "reviewing", label: "Đang xem xét" },
  { value: "resolved", label: "Đã giải quyết" },
  { value: "dismissed", label: "Đã bỏ qua" },
];

const REPORT_REASONS = {
  spam: "Spam",
  inappropriate: "Nội dung không phù hợp",
  harassment: "Quấy rối",
  violence: "Bạo lực",
  copyright: "Vi phạm bản quyền",
  other: "Khác",
};

const getStatusInfo = (status) => {
  const info = REPORT_STATUSES.find((s) => s.value === status);
  return {
    label: info?.label || status,
    color:
      status === "pending"
        ? "yellow"
        : status === "reviewing"
        ? "blue"
        : status === "resolved"
        ? "green"
        : "red",
  };
};

const getReasonLabel = (reason) => {
  return REPORT_REASONS[reason] || reason;
};

/**
 * ReportManagement Component
 * Admin Dashboard để quản lý các báo cáo vi phạm
 */
function ReportsPageContent() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  // Filters
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  // Selected report for detail view
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    loadReports();
  }, [pagination.page, filterStatus, filterType]);

  const loadReports = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await adminService.getReports({
        page: pagination.page,
        limit: pagination.limit,
        status: filterStatus,
        type: filterType,
      });

      if (response.success) {
        setReports(response.data.reports || []);
        setPagination({
          page: response.data.page || 1,
          limit: response.data.limit || 20,
          total: response.data.total || 0,
          pages: response.data.pages || 0,
        });
      }
    } catch (err) {
      setError(err.message || "Lỗi khi tải danh sách báo cáo");
      console.error("Load reports error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await adminService.handleReport(reportId, { status: newStatus });
      // Reload reports
      loadReports();
    } catch (err) {
      alert(err.message || "Lỗi khi cập nhật trạng thái");
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "video":
        return "🎥";
      case "comment":
        return "💬";
      case "user":
        return "👤";
      default:
        return "📄";
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Quản lý báo cáo vi phạm
        </h1>
        <p className="text-gray-600">
          Tổng số báo cáo: <strong>{pagination.total}</strong>
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          {/* Status Filter */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái
            </label>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả</option>
              {REPORT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại báo cáo
            </label>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả</option>
              <option value="video">Video</option>
              <option value="comment">Comment</option>
              <option value="user">User</option>
            </select>
          </div>

          {/* Refresh Button */}
          <div className="flex items-end">
            <button
              onClick={loadReports}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              disabled={loading}
            >
              {loading ? "Đang tải..." : "Làm mới"}
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Reports Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lý do
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người báo cáo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Không có báo cáo nào
                  </td>
                </tr>
              ) : (
                reports.map((report) => {
                  const statusInfo = getStatusInfo(report.status);
                  return (
                    <tr key={report.report_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        #{report.report_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="flex items-center gap-2">
                          {getTypeIcon(report.reported_type)}
                          <span className="capitalize">
                            {report.reported_type}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getReasonLabel(report.reason)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        User #{report.reporter_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={report.status}
                          onChange={(e) =>
                            handleStatusChange(report.report_id, e.target.value)
                          }
                          className={`px-3 py-1 rounded-full text-xs font-medium border focus:outline-none focus:ring-2 
                            ${
                              statusInfo.color === "yellow"
                                ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                                : statusInfo.color === "blue"
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : statusInfo.color === "green"
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-red-100 text-red-800 border-red-300"
                            }
                          `}
                        >
                          {REPORT_STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(report.created_at).toLocaleDateString(
                          "vi-VN"
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedReport(report)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })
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

      {/* Report Detail Modal */}
      {selectedReport && (
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onStatusUpdate={(newStatus) => {
            handleStatusChange(selectedReport.report_id, newStatus);
            setSelectedReport(null);
          }}
        />
      )}
    </div>
  );
}

// Wrap with AdminProtectedRoute
export default function ReportsPage() {
  return (
    <AdminProtectedRoute>
      <ReportsPageContent />
    </AdminProtectedRoute>
  );
}
/**
 * Report Detail Modal Component
 */
function ReportDetailModal({ report, onClose, onStatusUpdate }) {
  const statusInfo = getStatusInfo(report.status);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Chi tiết báo cáo #{report.report_id}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">
                Loại báo cáo:
              </label>
              <p className="text-gray-900 capitalize">{report.reported_type}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                ID đối tượng:
              </label>
              <p className="text-gray-900">{report.reported_id}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Lý do:
              </label>
              <p className="text-gray-900">{getReasonLabel(report.reason)}</p>
            </div>

            {report.description && (
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Mô tả chi tiết:
                </label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded">
                  {report.description}
                </p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-600">
                Người báo cáo:
              </label>
              <p className="text-gray-900">User #{report.reporter_id}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Trạng thái:
              </label>
              <p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    statusInfo.color === "yellow"
                      ? "bg-yellow-100 text-yellow-800"
                      : statusInfo.color === "blue"
                      ? "bg-blue-100 text-blue-800"
                      : statusInfo.color === "green"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {statusInfo.label}
                </span>
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">
                Ngày tạo:
              </label>
              <p className="text-gray-900">
                {new Date(report.created_at).toLocaleString("vi-VN")}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Đóng
            </button>
            {report.status === "pending" && (
              <>
                <button
                  onClick={() => onStatusUpdate("reviewing")}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Đang xem xét
                </button>
                <button
                  onClick={() => onStatusUpdate("resolved")}
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  Giải quyết
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
