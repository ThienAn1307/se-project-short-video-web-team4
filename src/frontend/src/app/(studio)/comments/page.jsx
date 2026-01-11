"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from "../../../context/AuthContext";
import { studioService } from "../../../services/studioService";
import { reportService } from "../../../services/reportService";
import { 
  MessageSquare,
  Search,
  Filter,
  ChevronDown,
  Users,
  MoreVertical,
  Trash2,
  Flag,
  X
} from 'lucide-react';


// Component Comment Item
const CommentItem = ({ comment, onDelete, onReport, onNavigate }) => (
  <div className="flex items-start gap-3 p-4 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors">
    {/* Post Thumbnail */}
    <div 
      className="w-12 h-16 rounded-md bg-gray-200 flex-shrink-0 overflow-hidden cursor-pointer"
      onClick={() => onNavigate(comment.video?._id)}
    >
      {comment.video?.thumbnail_url ? (
        <img src={comment.video.thumbnail_url} alt={comment.video.title} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
      )}
    </div>

    {/* Comment Content */}
    <div className="flex-1 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
              {comment.user?.avatar_url ? (
                <img src={comment.user.avatar_url} alt={comment.user.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-400" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{comment.user?.username || 'Unknown'}</p>
              <p className="text-xs text-gray-500">
                {comment.user?.followerCount || 0} followers • {new Date(comment.createdAt).toLocaleDateString('vi-VN')}
              </p>
            </div>
          </div>
          <p 
            className="text-sm text-gray-700 mt-2 line-clamp-2 cursor-pointer hover:text-blue-600"
            onClick={() => onNavigate(comment.video?._id)}
          >
            {comment.content}
          </p>
          <p 
            className="text-xs text-gray-500 mt-1 truncate cursor-pointer hover:text-blue-600"
            onClick={() => onNavigate(comment.video?._id)}
          >
            Video: {comment.video?.title || 'Không có tiêu đề'}
          </p>
        </div>
        
        {/* More Options */}
        <div className="relative group">
          <button className="text-gray-400 hover:text-gray-600 p-1">
            <MoreVertical size={18} />
          </button>
          <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onReport(comment);
              }}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <Flag size={14} />
              Báo cáo
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(comment._id);
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 size={14} />
              Xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Component Dropdown Filter
const FilterDropdown = ({ label, icon, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
      >
        {icon && <span className="text-gray-500">{icon}</span>}
        <span>{selectedOption?.label || label}</span>
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                  value === option.value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Component Report Dialog
const ReportDialog = ({ comment, onClose, onSubmit }) => {
  const [reason, setReason] = useState('spam');
  const [description, setDescription] = useState('');

  const reasons = [
    { value: 'spam', label: 'Spam' },
    { value: 'harassment', label: 'Quấy rối' },
    { value: 'hate_speech', label: 'Ngôn từ gây thù ghét' },
    { value: 'violence', label: 'Bạo lực' },
    { value: 'nudity', label: 'Nội dung khiêu dâm' },
    { value: 'other', label: 'Khác' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(reason, description);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Báo cáo bình luận</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lý do báo cáo
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {reasons.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả chi tiết (không bắt buộc)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Nhập mô tả chi tiết về vi phạm..."
            />
          </div>

          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-xs text-gray-600 mb-1">Bình luận được báo cáo:</p>
            <p className="text-sm text-gray-800 line-clamp-2">{comment?.content}</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Gửi báo cáo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function CommentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  // State
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  });
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [minFollowers, setMinFollowers] = useState(null);
  const [followerFilter, setFollowerFilter] = useState('all');
  
  // Report state
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportingComment, setReportingComment] = useState(null);

  // Fetch comments
  const fetchComments = async (page = 1) => {
    try {
      setLoading(true);
      const result = await studioService.getStudioComments({
        page,
        limit: 20,
        search: searchQuery,
        sortBy,
        sortOrder,
        minFollowers,
      });
      
      setComments(result.comments);
      setPagination(result.pagination);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  // Effect để fetch data khi component mount hoặc filters thay đổi
  useEffect(() => {
    if (user) {
      fetchComments();
    }
  }, [user, searchQuery, sortBy, sortOrder, minFollowers]);

  // Handle search
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId) => {
    if (confirm('Bạn có chắc chắn muốn xóa bình luận này? (Nếu có câu trả lời, chúng cũng sẽ bị xóa)')) {
      try {
        // Call API to delete comment
        const response = await studioService.deleteComment(commentId);
        
        // Remove from UI
        setComments(prevComments => prevComments.filter(c => c._id !== commentId));
        
        // Update pagination count based on actual deleted count
        const deletedCount = response.deletedCount || 1;
        setPagination(prev => ({
          ...prev,
          totalItems: prev.totalItems - deletedCount
        }));
        
        // Show success message from backend
        alert(response.message || 'Đã xóa bình luận thành công!');
      } catch (error) {
        console.error('Error deleting comment:', error);
        alert('Không thể xóa bình luận. Vui lòng thử lại.');
        // Refresh to restore state
        fetchComments(pagination.currentPage);
      }
    }
  };

  // Handle report comment
  const handleReportComment = async (comment) => {
    setReportingComment(comment);
    setShowReportDialog(true);
  };

  // Submit report
  const submitReport = async (reason, description) => {
    try {
      await reportService.createReport({
        reported_type: 'comment',
        reported_id: reportingComment._id,
        reason,
        description
      });
      
      alert('Đã gửi báo cáo thành công!');
      setShowReportDialog(false);
      setReportingComment(null);
    } catch (error) {
      console.error('Error reporting comment:', error);
      alert('Không thể gửi báo cáo. Vui lòng thử lại.');
    }
  };

  // Handle navigate to post
  const handleNavigateToPost = (postId) => {
    if (postId) {
      router.push(`/post/${postId}`);
    }
  };

  // Handle follower filter change
  const handleFollowerFilterChange = (filter) => {
    setFollowerFilter(filter);
    if (filter === 'all') {
      setMinFollowers(null);
    } else if (filter === '10') {
      setMinFollowers(10);
    } else if (filter === '50') {
      setMinFollowers(50);
    } else if (filter === '100') {
      setMinFollowers(100);
    }
  };

  // Handle sort change
  const handleSortChange = (sort) => {
    if (sort === 'date') {
      setSortBy('createdAt');
      setSortOrder('desc');
    } else if (sort === 'followers') {
      setSortBy('followerCount');
      setSortOrder('desc');
    }
  };

  // Follower filter options
  const followerOptions = [
    { value: 'all', label: 'Tất cả người dùng' },
    { value: '10', label: 'Followers > 10' },
    { value: '50', label: 'Followers > 50' },
    { value: '100', label: 'Followers > 100' },
  ];

  // Sort options
  const sortOptions = [
    { value: 'date', label: 'Ngày bình luận (mới nhất)' },
    { value: 'followers', label: 'Số followers (cao nhất)' },
  ];

  // Handle page change
  const handlePageChange = (newPage) => {
    fetchComments(newPage);
  };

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
      <main className="mt-8 max-w-7xl mx-auto space-y-6 lg:px-10 pb-10">
        
        {/* Toolbar: Filters & Search */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          
          {/* Group Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
             <FilterDropdown
               label="Lọc theo người dùng"
               icon={<Users size={16}/>}
               options={followerOptions}
               value={followerFilter}
               onChange={handleFollowerFilterChange}
             />
             <FilterDropdown
               label="Sắp xếp theo"
               icon={<Filter size={16}/>}
               options={sortOptions}
               value={sortBy === 'createdAt' ? 'date' : 'followers'}
               onChange={handleSortChange}
             />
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
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 min-h-[600px]">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : comments.length > 0 ? (
              <>
                {/* Comments List */}
                <div>
                  {comments.map(comment => (
                    <CommentItem 
                      key={comment._id} 
                      comment={comment}
                      onDelete={handleDeleteComment}
                      onReport={handleReportComment}
                      onNavigate={handleNavigateToPost}
                    />
                  ))}
                </div>
                
                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100">
                    <button
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={pagination.currentPage === 1}
                      className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Trước
                    </button>
                    <span className="text-sm text-gray-600">
                      Trang {pagination.currentPage} / {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={pagination.currentPage === pagination.totalPages}
                      className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Sau
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center mb-4 relative">
                    <div className="w-16 h-2 bg-gray-200 rounded absolute top-8 left-4"></div>
                    <div className="w-10 h-2 bg-gray-200 rounded absolute top-12 left-4"></div>
                    <MessageSquare size={40} className="text-gray-300" />
                </div>
                
                <h3 className="text-gray-400 font-medium text-lg">Chưa có bình luận nào</h3>
                <p className="text-gray-300 text-sm mt-1">Bình luận mới sẽ xuất hiện tại đây</p>
              </div>
            )}
        </div>

      </main>
      
      {/* Report Dialog */}
      {showReportDialog && reportingComment && (
        <ReportDialog
          comment={reportingComment}
          onClose={() => {
            setShowReportDialog(false);
            setReportingComment(null);
          }}
          onSubmit={submitReport}
        />
      )}
    </div>
  );
}
