"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { postService } from "../../../../services/postService";
import { interactionService } from "../../../../services/interactionService";
import { useAuth } from "../../../../context/AuthContext";
import { Heart, MessageCircle, Share2, ArrowLeft, Edit, X, AlertCircle } from "lucide-react";
import ImageCarousel from "../../../../components/ImageCarousel";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Follow state
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  
  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({ title: "", description: "", privacy: "public" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await postService.getPostById(params.postId);
        
        setPost(response.data.data);
        
        // Check follow status if user is logged in and viewing someone else's post
        if (user && response.data.data.user_id && user.id !== response.data.data.user_id) {
          try {
            const followStatus = await interactionService.checkFollowStatus(response.data.data.user_id);
            setIsFollowing(followStatus?.isFollowing || false);
          } catch (err) {
            console.error("Error checking follow status:", err);
          }
        }
      } catch (err) {
        console.error("Error fetching post:", err);
        setError(err.response?.data?.message || err.message || "Lỗi tải bài đăng");
      } finally {
        setLoading(false);
      }
    };

    if (params.postId) {
      fetchPost();
    }
  }, [params.postId, user]);

  const handleFollowToggle = async () => {
    if (!user || !post?.user_id) return;
    
    try {
      setFollowLoading(true);
      
      if (isFollowing) {
        await interactionService.unfollowUser(post.user_id);
        setIsFollowing(false);
      } else {
        await interactionService.followUser(post.user_id);
        setIsFollowing(true);
      }
    } catch (err) {
      console.error("Error toggling follow:", err);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin w-12 h-12 border-4 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center bg-white p-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-red-500">✕</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Không thể tải bài đăng</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2.5 bg-[#FE2C55] text-white font-semibold rounded-lg hover:bg-[#FE2C55]/90 transition-colors"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-white">
        <p className="text-gray-500">Không tìm thấy bài đăng</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 bg-white z-20 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => {
              // If user owns this post, go to studio posts, otherwise go back
              if (user && user.id === post?.user_id) {
                router.push('/posts');
              } else {
                router.back();
              }
            }}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Bài đăng</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Video/Image */}
          <div className="lg:sticky lg:top-24 self-start">
            <div className="bg-black rounded-lg overflow-hidden aspect-[9/16] max-h-[80vh]">
              {/* Photo Mode: Nếu có images array, hiển thị carousel (hoặc single nếu chỉ 1 ảnh) */}
              {post.images && post.images.length > 0 ? (
                <ImageCarousel images={post.images.map(img => img.url)} alt={post.title} />
              ) : post.video_url || post.thumbnail_url ? (
                // Video Mode hoặc single image từ video_url/thumbnail_url
                (post.video_url && post.video_url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) || !post.video_url ? (
                  <img
                    src={post.thumbnail_url || post.video_url}
                    alt={post.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <video
                    src={post.video_url}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full object-contain"
                  />
                )
              ) : null}
            </div>
          </div>

          {/* Post Info */}
          <div className="space-y-6">
            {/* User Info */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => post.user?.id && router.push(`/profile/${post.user.id}`)}
                >
                  <img
                    src={post.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.id || 'user'}`}
                    alt={post.user?.username}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p 
                    className="font-bold text-gray-900 cursor-pointer hover:underline"
                    onClick={() => post.user?.id && router.push(`/profile/${post.user.id}`)}
                  >
                    {post.user?.username || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-500">{post.user?.full_name || ''}</p>
                </div>
              </div>
              {user && user.id === post.user_id ? (
                <button 
                  onClick={() => {
                    setEditFormData({
                      title: post.title || "",
                      description: post.description || "",
                      privacy: post.privacy || "public"
                    });
                    setShowEditModal(true);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 font-semibold rounded hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <Edit size={18} />
                  Chỉnh sửa
                </button>
              ) : user && user.id !== post.user_id ? (
                <button 
                  onClick={handleFollowToggle}
                  disabled={followLoading}
                  className={`px-6 py-2 font-semibold rounded transition-colors ${
                    isFollowing 
                      ? 'border border-gray-300 text-gray-700 hover:bg-gray-50' 
                      : 'bg-[#FE2C55] text-white hover:bg-[#FE2C55]/90'
                  } ${followLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {followLoading ? 'Đang xử lý...' : isFollowing ? 'Đang follow' : 'Follow'}
                </button>
              ) : null}
            </div>

            {/* Title */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{post.title}</h2>
              {post.description && (
                <p className="text-gray-700 whitespace-pre-wrap">{post.description}</p>
              )}
            </div>

            {/* Hashtags */}
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.hashtags.map((tag, idx) => (
                  <span key={idx} className="text-[#FE2C55] font-medium">
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-6 py-4 border-y border-gray-200">
              <div className="flex items-center gap-2">
                <Heart size={20} className="text-gray-700" />
                <span className="font-semibold">{post.likes_count || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle size={20} className="text-gray-700" />
                <span className="font-semibold">{post.comments_count || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <Share2 size={20} className="text-gray-700" />
                <span className="font-semibold">{post.shares_count || 0}</span>
              </div>
            </div>

            {/* Meta Info */}
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <span className="font-medium">Lượt xem:</span> {(post.views_count || 0).toLocaleString()}
              </p>
              {post.duration > 0 && (
                <p>
                  <span className="font-medium">Thời lượng:</span> {Math.floor(post.duration / 60)}:{(post.duration % 60).toString().padStart(2, '0')}
                </p>
              )}
              <p>
                <span className="font-medium">Quyền riêng tư:</span> {
                  post.privacy === 'public' ? 'Công khai' : 
                  post.privacy === 'followers' ? 'Người theo dõi' : 
                  'Riêng tư'
                }
              </p>
              <p>
                <span className="font-medium">Ngày đăng:</span> {new Date(post.createdAt).toLocaleDateString('vi-VN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              {post.music && (
                <p>
                  <span className="font-medium">Nhạc nền:</span> {post.music}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Chỉnh sửa bài đăng</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSaveError(null);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Warning */}
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                <div className="text-sm">
                  <p className="font-medium text-blue-900">Lưu ý về chỉnh sửa</p>
                  <p className="text-blue-700 mt-1">
                    Bạn chỉ có thể chỉnh sửa <strong>tiêu đề và mô tả</strong> tối đa 3 lần. 
                    Còn lại: <strong>{Math.max(0, 3 - (post?.edit_count || 0))}</strong> lần.
                    <br />
                    <strong>Quyền riêng tư</strong> có thể thay đổi không giới hạn.
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {saveError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{saveError}</p>
                </div>
              )}

              {/* Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  
                  if (!editFormData.title.trim()) {
                    setSaveError("Tiêu đề không được để trống");
                    return;
                  }
                  
                  if (editFormData.title.length > 200) {
                    setSaveError("Tiêu đề không được vượt quá 200 ký tự");
                    return;
                  }
                  
                  try {
                    setSaving(true);
                    setSaveError(null);
                    
                    // Check if title or description changed
                    const titleChanged = editFormData.title.trim() !== (post.title || "");
                    const descriptionChanged = editFormData.description.trim() !== (post.description || "");
                    const privacyChanged = editFormData.privacy !== (post.privacy || "public");
                    
                    // Check if user is trying to edit title/description but has no quota left
                    if ((titleChanged || descriptionChanged) && (post.edit_count || 0) >= 3) {
                      setSaveError("Bạn đã hết lượt chỉnh sửa tiêu đề và mô tả (3/3 lần). Chỉ có thể thay đổi quyền riêng tư.");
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
                    if ((post.edit_count || 0) < 3) {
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
                    
                    const result = await postService.updatePost(post._id, updateData);
                    
                    // Update local state - only increment edit_count if title/description changed
                    const newEditCount = (titleChanged || descriptionChanged) 
                      ? (post.edit_count || 0) + 1 
                      : (post.edit_count || 0);
                    
                    setPost(prev => ({
                      ...prev,
                      title: result.data?.title || updateData.title || prev.title,
                      description: result.data?.description || updateData.description || prev.description,
                      privacy: result.data?.privacy || updateData.privacy || prev.privacy,
                      edit_count: result.data?.edit_count || newEditCount,
                    }));
                    
                    setShowEditModal(false);
                    setSaveError(null);
                  } catch (err) {
                    console.error("Error updating post:", err);
                    setSaveError(err.response?.data?.message || "Lỗi cập nhật bài đăng");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="space-y-4"
              >
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tiêu đề <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none"
                    placeholder="Nhập tiêu đề bài đăng..."
                    maxLength={200}
                    disabled={saving}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {editFormData.title.length}/200 ký tự
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    value={editFormData.description}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none resize-none"
                    placeholder="Thêm mô tả cho bài đăng..."
                    rows={5}
                    maxLength={5000}
                    disabled={saving}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {editFormData.description.length}/5000 ký tự
                  </p>
                </div>

                {/* Privacy */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quyền riêng tư
                  </label>
                  <select
                    value={editFormData.privacy}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, privacy: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none"
                    disabled={saving}
                  >
                    <option value="public">Mọi người</option>
                    <option value="followers">Người theo dõi</option>
                    <option value="private">Riêng tư</option>
                  </select>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSaveError(null);
                    }}
                    className="flex-1 px-6 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={saving}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-2.5 bg-[#FE2C55] text-white font-semibold rounded-lg hover:bg-[#FE2C55]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={saving}
                  >
                    {saving ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
