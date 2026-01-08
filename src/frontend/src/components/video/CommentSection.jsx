"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Send, Heart, MessageCircle } from "lucide-react";
import { useComments } from "../../context/CommentsContext";
import { postService } from "../../services/postService";

export default function CommentSection({ onClose, isLoggedIn, videoId, currentUser, onCommentCountChange }) {
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState([]); // State cho comments từ API
  const [fetchingComments, setFetchingComments] = useState(true);
  const router = useRouter();

  // Fetch comments từ API khi component mount
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setFetchingComments(true);
        const response = await postService.getComments(videoId);
        
        // response có thể là array hoặc object với data/comments
        const commentsData = Array.isArray(response) ? response : (response.data?.comments || response.data || []);
        
        // Separate parent comments and replies
        const parentComments = commentsData.filter(comment => !comment.parent_id);
        const replies = commentsData.filter(comment => comment.parent_id);
        
        // Transform parent comments
        const transformedComments = parentComments.map(comment => {
          // Find replies for this comment
          const commentReplies = replies
            .filter(reply => reply.parent_id.toString() === comment._id.toString())
            .map(reply => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl: reply.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false, // Use isLiked from backend
            }));
          
          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl: comment.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false, // Use isLiked from backend
            replies: commentReplies
          };
        });
        
        setComments(transformedComments);
        
        // Update comment count - count only parent comments
        if (onCommentCountChange) {
          onCommentCountChange(transformedComments.length);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
        setComments([]);
      } finally {
        setFetchingComments(false);
      }
    };

    if (videoId) {
      fetchComments();
    }
  }, [videoId, onCommentCountChange]);

  // Format thời gian kiểu TikTok
  const formatTimestamp = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    
    if (seconds < 60) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    if (weeks < 4) return `${weeks} tuần trước`;
    if (months < 12) return `${months} tháng trước`;
    return `${Math.floor(months / 12)} năm trước`;
  };

  const getTotalCommentCount = () => {
    return comments.length;
  };

  // Cập nhật comment count khi comments thay đổi
  useEffect(() => {
    if (onCommentCountChange) {
      onCommentCountChange(getTotalCommentCount());
    }
  }, [comments.length, onCommentCountChange]);

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    if (loading) return;

    setLoading(true);
    
    try {
      if (replyingTo) {
        // Gửi reply
        const replyData = {
          content: commentText,
          parent_comment_id: replyingTo
        };
        await postService.addComment(videoId, replyData);
        // Refresh comments list
        const response = await postService.getComments(videoId);
        const commentsData = Array.isArray(response) ? response : (response.data?.comments || response.data || []);
        
        // Separate parent comments and replies
        const parentComments = commentsData.filter(comment => !comment.parent_id);
        const replies = commentsData.filter(comment => comment.parent_id);
        
        const transformedComments = parentComments.map(comment => {
          const commentReplies = replies
            .filter(reply => reply.parent_id.toString() === comment._id.toString())
            .map(reply => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl: reply.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false,
            }));
          
          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl: comment.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false,
            replies: commentReplies
          };
        });
        
        setComments(transformedComments);
        setReplyingTo(null);
        setCommentText(''); // Clear input after reply
      } else {
        // Gửi comment mới
        const commentData = {
          content: commentText
        };
        await postService.addComment(videoId, commentData);
        // Refresh comments list
        const response = await postService.getComments(videoId);
        const commentsData = Array.isArray(response) ? response : (response.data?.comments || response.data || []);
        
        // Separate parent comments and replies
        const parentComments = commentsData.filter(comment => !comment.parent_id);
        const replies = commentsData.filter(comment => comment.parent_id);
        
        const transformedComments = parentComments.map(comment => {
          const commentReplies = replies
            .filter(reply => reply.parent_id.toString() === comment._id.toString())
            .map(reply => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl: reply.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false,
            }));
          
          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl: comment.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false,
            replies: commentReplies
          };
        });
        
        setComments(transformedComments);
        setCommentText(''); // Clear input after comment
      }
    } catch (error) {
      alert("Không thể gửi bình luận. Vui lòng thử lại!");
      console.error("Error sending comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginClick = () => {
    router.push("/login");
  };

  const handleToggleCommentLike = async (commentId, isReply = false, parentId = null) => {
    if (!isLoggedIn) return;
    
    try {
      // Optimistic update first
      const updatedComments = comments.map(comment => {
        if (comment.id === commentId) {
          // Toggle main comment like
          const newIsLiked = !comment.isLiked;
          return {
            ...comment,
            isLiked: newIsLiked,
            likes: newIsLiked ? comment.likes + 1 : Math.max(0, comment.likes - 1)
          };
        }
        // Check replies
        if (comment.replies && comment.replies.length > 0) {
          const updatedReplies = comment.replies.map(reply => {
            if (reply.id === commentId) {
              const newIsLiked = !reply.isLiked;
              return {
                ...reply,
                isLiked: newIsLiked,
                likes: newIsLiked ? reply.likes + 1 : Math.max(0, reply.likes - 1)
              };
            }
            return reply;
          });
          return { ...comment, replies: updatedReplies };
        }
        return comment;
      });
      
      setComments(updatedComments);
      
      // Call API
      const currentComment = updatedComments
        .flatMap(c => [c, ...(c.replies || [])])
        .find(c => c.id === commentId);
      
      if (currentComment && currentComment.isLiked) {
        await postService.likeComment(commentId);
      } else {
        await postService.unlikeComment(commentId);
      }
    } catch (error) {
      console.error("Error toggling comment like:", error);
      // Revert optimistic update on error
      const response = await postService.getComments(videoId);
      const commentsData = Array.isArray(response) ? response : (response.data?.comments || response.data || []);
      
      const parentComments = commentsData.filter(comment => !comment.parent_id);
      const replies = commentsData.filter(comment => comment.parent_id);
      
      const transformedComments = parentComments.map(comment => {
        const commentReplies = replies
          .filter(reply => reply.parent_id.toString() === comment._id.toString())
          .map(reply => ({
            id: reply._id,
            text: reply.content,
            userId: reply.user_id,
            username: reply.user?.username || `user_${reply.user_id}`,
            avatarUrl: reply.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
            timestamp: new Date(reply.createdAt).getTime(),
            likes: reply.likes_count || 0,
            isLiked: reply.isLiked || false,
          }));
        
        return {
          id: comment._id,
          text: comment.content,
          userId: comment.user_id,
          username: comment.user?.username || `user_${comment.user_id}`,
          avatarUrl: comment.user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
          timestamp: new Date(comment.createdAt).getTime(),
          likes: comment.likes_count || 0,
          isLiked: comment.isLiked || false,
          replies: commentReplies
        };
      });
      
      setComments(transformedComments);
    }
  };

  const handleReply = (commentId, username) => {
    setReplyingTo(commentId);
    setCommentText(`@${username} `);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setCommentText("");
  };

  const handleProfileClick = (userId, username) => {
    // Ưu tiên dùng userId nếu có, không thì dùng username
    const profileId = userId || username;
    router.push(`/profile/${profileId}`);
  };

  return (
    <div className="flex flex-col h-full bg-white relative md:border-l border-gray-100 shadow-xl">
      {/* Mobile: Swipe indicator */}
      <div className="md:hidden w-12 h-1 bg-gray-300 rounded-full mx-auto mt-2 mb-1"></div>
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-bold">Bình luận ({getTotalCommentCount()})</h3>
        <button onClick={onClose}><X size={20}/></button>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageCircle size={48} className="mb-2 opacity-50" />
            <p className="text-sm">Hãy là người đầu tiên bình luận!</p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="space-y-3">
                {/* Main Comment */}
                <div className="flex gap-3 group">
                  <img 
                    src={comment.avatarUrl} 
                    className="w-8 h-8 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity" 
                    alt={comment.username}
                    onClick={() => handleProfileClick(comment.userId, comment.username)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span 
                        className="font-semibold text-sm cursor-pointer hover:underline"
                        onClick={() => handleProfileClick(comment.userId, comment.username)}
                      >
                        {comment.username}
                      </span>
                      <span className="text-xs text-gray-400">{formatTimestamp(comment.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-800 mt-1 break-words">{comment.text}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <button 
                        onClick={() => isLoggedIn && handleToggleCommentLike(comment.id)}
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#FE2C55] transition-colors"
                      >
                        <Heart 
                          size={14} 
                          className={comment.isLiked ? "fill-[#FE2C55] text-[#FE2C55]" : ""} 
                        />
                        {comment.likes > 0 && <span>{comment.likes}</span>}
                      </button>
                      <button 
                        onClick={() => isLoggedIn ? handleReply(comment.id, comment.username) : handleLoginClick()}
                        className="text-xs text-gray-500 hover:text-gray-700 transition-colors font-semibold"
                      >
                        Trả lời
                      </button>
                      {comment.replies?.length > 0 && (
                        <span className="text-xs text-gray-400">
                          {comment.replies.length} câu trả lời
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="ml-11 space-y-3 border-l-2 border-gray-100 pl-4">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex gap-3 group">
                        <img 
                          src={reply.avatarUrl} 
                          className="w-6 h-6 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity" 
                          alt={reply.username}
                          onClick={() => handleProfileClick(reply.userId, reply.username)}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span 
                              className="font-semibold text-xs cursor-pointer hover:underline"
                              onClick={() => handleProfileClick(reply.userId, reply.username)}
                            >
                              {reply.username}
                            </span>
                            <span className="text-xs text-gray-400">{formatTimestamp(reply.timestamp)}</span>
                          </div>
                          <p className="text-xs text-gray-800 mt-1 break-words">{reply.text}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <button 
                              onClick={() => isLoggedIn && handleToggleCommentLike(reply.id, true, comment.id)}
                              className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#FE2C55] transition-colors"
                            >
                              <Heart 
                                size={12} 
                                className={reply.isLiked ? "fill-[#FE2C55] text-[#FE2C55]" : ""} 
                              />
                              {reply.likes > 0 && <span>{reply.likes}</span>}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t">
        {isLoggedIn ? (
          <div className="space-y-2">
            {replyingTo && (
              <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                <span className="text-xs text-gray-600">Đang trả lời bình luận...</span>
                <button 
                  onClick={cancelReply}
                  className="text-xs text-[#FE2C55] hover:text-[#e62a4d] font-semibold"
                >
                  Hủy
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input 
                placeholder={replyingTo ? "Viết câu trả lời..." : "Thêm bình luận..."}
                className="flex-1 bg-gray-100 p-3 rounded-full outline-none text-sm focus:ring-2 focus:ring-[#FE2C55] transition-all"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
              />
              <button 
                onClick={handleSendComment}
                disabled={!commentText.trim()}
                className={`p-3 rounded-full transition-all ${
                  commentText.trim() 
                    ? "bg-[#FE2C55] text-white hover:bg-[#e62a4d]" 
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={handleLoginClick}
            className="w-full text-center text-white bg-[#FE2C55] hover:bg-[#e62a4d] font-bold text-sm py-3 rounded-full transition-all"
          >
            Đăng nhập để bình luận
          </button>
        )}
      </div>
    </div>
  );
}