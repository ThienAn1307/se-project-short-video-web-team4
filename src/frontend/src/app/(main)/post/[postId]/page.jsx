"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { postService } from "../../../../services/postService";
import { useAuth } from "../../../../context/AuthContext";
import { Heart, MessageCircle, Share2, ArrowLeft, Edit } from "lucide-react";
import ImageCarousel from "../../../../components/ImageCarousel";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log("Fetching post:", params.postId);
        
        const response = await postService.getPostById(params.postId);
        console.log("Post data:", response);
        
        setPost(response.data);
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
  }, [params.postId]);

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
            onClick={() => router.back()}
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
                <ImageCarousel images={post.images} alt={post.title} />
              ) : post.video_url ? (
                // Video Mode hoặc single image từ video_url
                post.video_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <img
                    src={post.video_url}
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
                <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden">
                  <img
                    src={post.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.username || 'user'}`}
                    alt={post.user?.username}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{post.user?.username || 'Unknown'}</p>
                  <p className="text-sm text-gray-500">{post.user?.full_name || ''}</p>
                </div>
              </div>
              {user && user.id === post.user_id ? (
                <button 
                  onClick={() => router.push(`/post/${post._id}/edit`)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 font-semibold rounded hover:bg-gray-50 transition-colors flex items-center gap-2"
                >
                  <Edit size={18} />
                  Chỉnh sửa
                </button>
              ) : user && user.id !== post.user_id ? (
                <button className="px-6 py-2 bg-[#FE2C55] text-white font-semibold rounded hover:bg-[#FE2C55]/90 transition-colors">
                  Follow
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
                <span className="font-medium">Danh mục:</span> {post.category_id || 'Không xác định'}
              </p>
              {post.duration > 0 && (
                <p>
                  <span className="font-medium">Thời lượng:</span> {Math.floor(post.duration / 60)}:{(post.duration % 60).toString().padStart(2, '0')}
                </p>
              )}
              <p>
                <span className="font-medium">Trạng thái:</span> {post.is_public ? 'Công khai' : 'Riêng tư'}
              </p>
              <p>
                <span className="font-medium">Ngày đăng:</span> {new Date(post.createdAt).toLocaleDateString('vi-VN')}
              </p>
            </div>

            {/* Success Message */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">🎉 Bài đăng đã được tạo thành công!</p>
              <p className="text-sm text-green-700 mt-1">
                Bạn có thể chia sẻ bài đăng này hoặc tiếp tục khám phá nội dung khác.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
