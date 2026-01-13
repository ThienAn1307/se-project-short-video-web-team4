"use client";
import { useState, useEffect } from "react";
import { X, Heart, MessageCircle, Eye, Share2 } from "lucide-react";
import adminAxiosClient from "@/utils/adminAxiosClient";

export default function PostViewModal({ postId, isOpen, onClose }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && postId) {
      loadPostDetails();
    }
  }, [isOpen, postId]);

  const loadPostDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load post details using admin endpoint to bypass privacy
      // Note: adminAxiosClient already unwraps response.data in interceptor
      const postRes = await adminAxiosClient.get(`/admin/posts/${postId}`);
      // console.log("Post response:", postRes);
      // postRes is already unwrapped, check for .data property or use directly
      const postData = postRes.data || postRes;
      setPost(postData);

      // Load comments
      const commentsRes = await adminAxiosClient.get(
        `/interactions/posts/${postId}/comments?limit=50`
      );
      // console.log("Comments response:", commentsRes);
      // commentsRes is already unwrapped array
      const commentsData = Array.isArray(commentsRes)
        ? commentsRes
        : commentsRes?.comments || [];
      setComments(commentsData);
    } catch (error) {
      console.error("Error loading post details:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "Không thể tải bài đăng"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">Chi tiết bài đăng</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Đang tải...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={loadPostDetails}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Thử lại
              </button>
            </div>
          </div>
        ) : post ? (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Left: Video/Image */}
              <div className="bg-black rounded-lg overflow-hidden flex items-center justify-center">
                {post.video_url ? (
                  <video
                    src={post.video_url}
                    controls
                    className="w-full h-auto max-h-[600px]"
                    poster={post.thumbnail_url}
                  >
                    Trình duyệt không hỗ trợ video
                  </video>
                ) : post.thumbnail_url ? (
                  <img
                    src={post.thumbnail_url}
                    alt={post.title}
                    className="w-full h-auto max-h-[600px] object-contain"
                  />
                ) : (
                  <div className="text-white p-8">Không có media</div>
                )}
              </div>

              {/* Right: Info & Comments */}
              <div className="flex flex-col">
                {/* Post Info */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-2">
                    {post.title || "Không có tiêu đề"}
                  </h3>
                  <p className="text-gray-700 mb-4">
                    {post.description || "Không có mô tả"}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Heart size={18} className="text-red-500" />
                      <span className="font-medium">
                        {post.likes_count || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageCircle size={18} className="text-blue-500" />
                      <span className="font-medium">
                        {post.comments_count || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye size={18} className="text-gray-500" />
                      <span className="font-medium">
                        {post.views_count || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Share2 size={18} className="text-green-500" />
                      <span className="font-medium">
                        {post.shares_count || 0}
                      </span>
                    </div>
                  </div>

                  {/* Privacy */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-600">
                      Quyền riêng tư:
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        post.privacy === "public"
                          ? "bg-green-100 text-green-800"
                          : post.privacy === "followers"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {post.privacy === "public"
                        ? "Công khai"
                        : post.privacy === "followers"
                        ? "Follower"
                        : "Riêng tư"}
                    </span>
                  </div>

                  {/* Hashtags */}
                  {post.hashtags && post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.hashtags.map((tag, index) => (
                        <span
                          key={index}
                          className="text-sm text-blue-600 hover:underline cursor-pointer"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    ID: {post._id} • Tạo lúc:{" "}
                    {new Date(post.createdAt).toLocaleString("vi-VN")}
                  </div>
                </div>

                {/* Comments Section */}
                <div className="flex-1 border-t pt-4">
                  <h4 className="font-bold mb-4">
                    Bình luận ({comments.length})
                  </h4>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {comments.length === 0 ? (
                      <p className="text-gray-500 text-sm text-center py-4">
                        Chưa có bình luận nào
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div
                          key={comment._id}
                          className="bg-gray-50 rounded-lg p-3"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={
                                comment.user?.avatar_url ||
                                `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user?.username}`
                              }
                              alt={comment.user?.username}
                              className="w-8 h-8 rounded-full"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm">
                                  {comment.user?.display_name ||
                                    comment.user?.username ||
                                    "Unknown"}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {new Date(
                                    comment.createdAt
                                  ).toLocaleDateString("vi-VN")}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">
                                {comment.content}
                              </p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Heart size={12} />
                                  {comment.likes_count || 0}
                                </span>
                                {comment.replies_count > 0 && (
                                  <span>{comment.replies_count} phản hồi</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8">
            <p className="text-gray-500">Không tìm thấy bài đăng</p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
