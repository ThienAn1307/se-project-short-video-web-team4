"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { postService } from "../../../../../services/postService";
import { useAuth } from "../../../../../context/AuthContext";
import { ArrowLeft, AlertCircle, Info } from "lucide-react";

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    privacy: "public",
  });

  // Fetch post data
  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await postService.getPostById(params.postId);
        const postData = response.data;
        
        // Check if user owns this post
        if (postData.user_id !== user?.id) {
          setError("Bạn không có quyền chỉnh sửa bài đăng này");
          return;
        }
        
        setPost(postData);
        setFormData({
          title: postData.title || "",
          description: postData.description || "",
          privacy: postData.privacy || "public",
        });
      } catch (err) {
        console.error("Error fetching post:", err);
        setError(err.response?.data?.message || "Không thể tải bài đăng");
      } finally {
        setLoading(false);
      }
    };

    if (params.postId && user) {
      fetchPost();
    }
  }, [params.postId, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate
    if (!formData.title.trim()) {
      setSaveError("Tiêu đề không được để trống");
      return;
    }
    
    if (formData.title.length > 200) {
      setSaveError("Tiêu đề không được vượt quá 200 ký tự");
      return;
    }
    
    if (formData.description.length > 5000) {
      setSaveError("Mô tả không được vượt quá 5000 ký tự");
      return;
    }
    
    try {
      setSaving(true);
      setSaveError(null);
      
      const updateData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        privacy: formData.privacy,
      };
      
      await postService.updatePost(params.postId, updateData);
      
      // Show success and redirect
      alert("✅ Cập nhật bài đăng thành công!");
      router.push(`/post/${params.postId}`);
    } catch (err) {
      console.error("Error updating post:", err);
      const errorMsg = err.response?.data?.message || err.message || "Lỗi cập nhật bài đăng";
      setSaveError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const remainingEdits = post ? Math.max(0, 3 - (post.edit_count || 0)) : 0;
  const canEdit = remainingEdits > 0;

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-12 h-12 border-4 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-500" size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Lỗi</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-2.5 bg-[#FE2C55] text-white font-semibold rounded-lg hover:bg-[#FE2C55]/90 transition-colors"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 bg-white z-20 border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Chỉnh sửa bài đăng</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Edit Limit Warning */}
        <div className={`mb-6 p-4 rounded-lg border ${
          remainingEdits === 0 
            ? "bg-red-50 border-red-200" 
            : remainingEdits === 1 
            ? "bg-yellow-50 border-yellow-200" 
            : "bg-blue-50 border-blue-200"
        }`}>
          <div className="flex items-start gap-3">
            <Info className={`flex-shrink-0 mt-0.5 ${
              remainingEdits === 0 
                ? "text-red-600" 
                : remainingEdits === 1 
                ? "text-yellow-600" 
                : "text-blue-600"
            }`} size={20} />
            <div className="flex-1">
              <p className={`font-semibold ${
                remainingEdits === 0 
                  ? "text-red-800" 
                  : remainingEdits === 1 
                  ? "text-yellow-800" 
                  : "text-blue-800"
              }`}>
                {remainingEdits === 0 
                  ? "Đã hết lượt chỉnh sửa" 
                  : `Còn ${remainingEdits} lượt chỉnh sửa`}
              </p>
              <p className={`text-sm mt-1 ${
                remainingEdits === 0 
                  ? "text-red-700" 
                  : remainingEdits === 1 
                  ? "text-yellow-700" 
                  : "text-blue-700"
              }`}>
                {remainingEdits === 0 
                  ? "Bạn đã sử dụng hết 3 lượt chỉnh sửa tiêu đề và mô tả cho bài đăng này. Không thể chỉnh sửa thêm." 
                  : `Bạn có thể chỉnh sửa tiêu đề và mô tả tối đa ${remainingEdits} lần nữa.`}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {saveError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">{saveError}</p>
            </div>
          )}

          {/* Title */}
          <div className="mb-6">
            <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-2">
              Tiêu đề <span className="text-red-500">*</span>
              {!canEdit && <span className="text-red-500 text-xs font-bold ml-2">🔒 Đã khóa</span>}
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={(e) => {
                if (canEdit) {
                  handleChange(e);
                }
              }}
              onKeyDown={(e) => {
                if (!canEdit) {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                if (!canEdit) {
                  e.preventDefault();
                }
              }}
              disabled={!canEdit || saving}
              readOnly={!canEdit}
              style={!canEdit ? { userSelect: 'none', pointerEvents: 'none' } : {}}
              maxLength={200}
              className={`w-full px-4 py-3 border rounded-lg outline-none disabled:opacity-60 ${
                !canEdit
                  ? 'bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed'
                  : 'border-gray-300 focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent'
              }`}
              placeholder={!canEdit ? "Đã hết lượt chỉnh sửa" : "Nhập tiêu đề bài đăng"}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.title.length} / 200 ký tự
            </p>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
              Mô tả
              {!canEdit && <span className="text-red-500 text-xs font-bold ml-2">🔒 Đã khóa</span>}
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) => {
                if (canEdit) {
                  handleChange(e);
                }
              }}
              onKeyDown={(e) => {
                if (!canEdit) {
                  e.preventDefault();
                }
              }}
              onPaste={(e) => {
                if (!canEdit) {
                  e.preventDefault();
                }
              }}
              disabled={!canEdit || saving}
              readOnly={!canEdit}
              style={!canEdit ? { userSelect: 'none', pointerEvents: 'none' } : {}}
              maxLength={5000}
              rows={6}
              className={`w-full px-4 py-3 border rounded-lg outline-none resize-none disabled:opacity-60 ${
                !canEdit
                  ? 'bg-gray-200 border-gray-400 text-gray-600 cursor-not-allowed'
                  : 'border-gray-300 focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent'
              }`}
              placeholder={!canEdit ? "Đã hết lượt chỉnh sửa" : "Thêm mô tả cho bài đăng của bạn..."}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.description.length} / 5000 ký tự
            </p>
          </div>

          {/* Privacy */}
          <div className="mb-6">
            <label htmlFor="privacy" className="block text-sm font-semibold text-gray-900 mb-2">
              Quyền riêng tư
            </label>
            <select
              id="privacy"
              name="privacy"
              value={formData.privacy}
              onChange={handleChange}
              disabled={saving}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FE2C55] focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="public">Công khai</option>
              <option value="followers">Người theo dõi</option>
              <option value="private">Riêng tư</option>
            </select>
          </div>

          {/* Post Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Thông tin bài đăng</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Đã chỉnh sửa: <span className="font-medium">{post.edit_count || 0} lần</span></p>
              <p>Ngày đăng: <span className="font-medium">{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span></p>
              {post.updatedAt && post.updatedAt !== post.createdAt && (
                <p>Cập nhật: <span className="font-medium">{new Date(post.updatedAt).toLocaleDateString('vi-VN')}</span></p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={saving}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={!canEdit || saving}
              className="px-6 py-2.5 bg-[#FE2C55] text-white font-semibold rounded-lg hover:bg-[#FE2C55]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
