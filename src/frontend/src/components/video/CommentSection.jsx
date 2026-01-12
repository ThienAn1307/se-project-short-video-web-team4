"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { X, Send, Heart, MessageCircle } from "lucide-react";
import { useComments } from "../../context/CommentsContext";
import { postService } from "../../services/postService";
import { searchService } from "../../services/searchService";
import ReportButton from "../report/ReportButton";

export default function CommentSection({
  onClose,
  isLoggedIn,
  videoId,
  currentUser,
  onCommentCountChange,
}) {
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState([]); // State cho comments từ API
  const [fetchingComments, setFetchingComments] = useState(true);
  const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
  const [mentionSuggestions, setMentionSuggestions] = useState([]);
  const [mentionSearchQuery, setMentionSearchQuery] = useState("");
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const inputRef = useRef(null);
  const [expandedComments, setExpandedComments] = useState(new Set()); // Track which comments have expanded replies
  const INITIAL_REPLIES_SHOW = 2; // Show only 2 replies initially
  const router = useRouter();

  // Fetch comments từ API khi component mount
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setFetchingComments(true);
        const response = await postService.getComments(videoId);

        // response có thể là array hoặc object với data/comments
        const commentsData = Array.isArray(response)
          ? response
          : response.data?.comments || response.data || [];

        // Separate parent comments and replies
        const parentComments = commentsData.filter(
          (comment) => !comment.parent_id
        );
        const replies = commentsData.filter((comment) => comment.parent_id);

        // Transform parent comments
        const transformedComments = parentComments.map((comment) => {
          // Find replies for this comment
          const commentReplies = replies
            .filter(
              (reply) => reply.parent_id.toString() === comment._id.toString()
            )
            .map((reply) => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl:
                reply.user?.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false, // Use isLiked from backend
            }));

          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl:
              comment.user?.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false, // Use isLiked from backend
            replies: commentReplies,
          };
        });

        setComments(transformedComments);

        // Update comment count - count ALL (parent + replies)
        if (onCommentCountChange) {
          const totalCount = transformedComments.length + replies.length;
          onCommentCountChange(totalCount);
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
    // Count parent comments + all replies
    let total = comments.length; // Parent comments
    comments.forEach((comment) => {
      if (comment.replies) {
        total += comment.replies.length; // Add replies
      }
    });
    return total;
  };

  // Cập nhật comment count khi comments thay đổi
  useEffect(() => {
    if (onCommentCountChange) {
      onCommentCountChange(getTotalCommentCount());
    }
  }, [comments.length, onCommentCountChange]);

  // Handle @mention detection and search
  useEffect(() => {
    if (!isLoggedIn) return;

    const detectMention = () => {
      const textBeforeCursor = commentText.substring(0, cursorPosition);
      const atIndex = textBeforeCursor.lastIndexOf("@");

      if (atIndex === -1) {
        setShowMentionSuggestions(false);
        return;
      }

      const textAfterAt = textBeforeCursor.substring(atIndex + 1);

      // Check if there's a space after @, if so, stop showing suggestions
      if (textAfterAt.includes(" ")) {
        setShowMentionSuggestions(false);
        return;
      }

      // Only show suggestions if @ is at start or preceded by space
      if (atIndex > 0 && textBeforeCursor[atIndex - 1] !== " ") {
        setShowMentionSuggestions(false);
        return;
      }

      setMentionSearchQuery(textAfterAt);
      setShowMentionSuggestions(true);
      setSelectedSuggestionIndex(0);

      // Search for users - even if query is empty, show popular users
      searchUsers(textAfterAt);
    };

    detectMention();
  }, [commentText, cursorPosition, isLoggedIn]);

  const searchUsers = async (query) => {
    try {
      // If query is empty or very short, search for popular users with single char
      const searchQuery = query.length === 0 ? "a" : query;
      const response = await searchService.searchUsersForMention(
        searchQuery,
        5
      );
      if (response.success && response.data) {
        setMentionSuggestions(response.data);
      }
    } catch (error) {
      console.error("Error searching users:", error);
      setMentionSuggestions([]);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setCommentText(value);
    setCursorPosition(e.target.selectionStart);
  };

  const handleInputKeyDown = (e) => {
    if (showMentionSuggestions && mentionSuggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) =>
          prev < mentionSuggestions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) =>
          prev > 0 ? prev - 1 : mentionSuggestions.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        selectMentionSuggestion(mentionSuggestions[selectedSuggestionIndex]);
      } else if (e.key === "Escape") {
        setShowMentionSuggestions(false);
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendComment();
    }
  };

  const selectMentionSuggestion = (user) => {
    const textBeforeCursor = commentText.substring(0, cursorPosition);
    const atIndex = textBeforeCursor.lastIndexOf("@");
    const textBeforeAt = commentText.substring(0, atIndex);
    const textAfterCursor = commentText.substring(cursorPosition);

    const newText = `${textBeforeAt}@${user.username} ${textAfterCursor}`;
    setCommentText(newText);
    setShowMentionSuggestions(false);

    // Set cursor position after the mention
    setTimeout(() => {
      if (inputRef.current) {
        const newCursorPos = atIndex + user.username.length + 2;
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
        setCursorPosition(newCursorPos);
      }
    }, 0);
  };

  const renderCommentText = (text) => {
    // Highlight @mentions in comment text
    const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("@")) {
        const username = part.substring(1);
        return (
          <span
            key={index}
            className="text-[#FE2C55] font-semibold cursor-pointer hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/profile/${username}`);
            }}
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    if (loading) return;

    setLoading(true);
    setShowMentionSuggestions(false);

    try {
      if (replyingTo) {
        // Gửi reply
        const replyData = {
          content: commentText,
          parent_comment_id: replyingTo,
        };
        await postService.addComment(videoId, replyData);
        // Refresh comments list
        const response = await postService.getComments(videoId);
        const commentsData = Array.isArray(response)
          ? response
          : response.data?.comments || response.data || [];

        // Separate parent comments and replies
        const parentComments = commentsData.filter(
          (comment) => !comment.parent_id
        );
        const replies = commentsData.filter((comment) => comment.parent_id);

        const transformedComments = parentComments.map((comment) => {
          const commentReplies = replies
            .filter(
              (reply) => reply.parent_id.toString() === comment._id.toString()
            )
            .map((reply) => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl:
                reply.user?.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false,
            }));

          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl:
              comment.user?.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false,
            replies: commentReplies,
          };
        });

        setComments(transformedComments);
        setReplyingTo(null);
        setCommentText(""); // Clear input after reply
      } else {
        // Gửi comment mới
        const commentData = {
          content: commentText,
        };
        await postService.addComment(videoId, commentData);
        // Refresh comments list
        const response = await postService.getComments(videoId);
        const commentsData = Array.isArray(response)
          ? response
          : response.data?.comments || response.data || [];

        // Separate parent comments and replies
        const parentComments = commentsData.filter(
          (comment) => !comment.parent_id
        );
        const replies = commentsData.filter((comment) => comment.parent_id);

        const transformedComments = parentComments.map((comment) => {
          const commentReplies = replies
            .filter(
              (reply) => reply.parent_id.toString() === comment._id.toString()
            )
            .map((reply) => ({
              id: reply._id,
              text: reply.content,
              userId: reply.user_id,
              username: reply.user?.username || `user_${reply.user_id}`,
              avatarUrl:
                reply.user?.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
              timestamp: new Date(reply.createdAt).getTime(),
              likes: reply.likes_count || 0,
              isLiked: reply.isLiked || false,
            }));

          return {
            id: comment._id,
            text: comment.content,
            userId: comment.user_id,
            username: comment.user?.username || `user_${comment.user_id}`,
            avatarUrl:
              comment.user?.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
            timestamp: new Date(comment.createdAt).getTime(),
            likes: comment.likes_count || 0,
            isLiked: comment.isLiked || false,
            replies: commentReplies,
          };
        });

        setComments(transformedComments);
        setCommentText(""); // Clear input after comment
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

  const handleToggleCommentLike = async (
    commentId,
    isReply = false,
    parentId = null
  ) => {
    if (!isLoggedIn) return;

    try {
      // Optimistic update first
      const updatedComments = comments.map((comment) => {
        if (comment.id === commentId) {
          // Toggle main comment like
          const newIsLiked = !comment.isLiked;
          return {
            ...comment,
            isLiked: newIsLiked,
            likes: newIsLiked
              ? comment.likes + 1
              : Math.max(0, comment.likes - 1),
          };
        }
        // Check replies
        if (comment.replies && comment.replies.length > 0) {
          const updatedReplies = comment.replies.map((reply) => {
            if (reply.id === commentId) {
              const newIsLiked = !reply.isLiked;
              return {
                ...reply,
                isLiked: newIsLiked,
                likes: newIsLiked
                  ? reply.likes + 1
                  : Math.max(0, reply.likes - 1),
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
        .flatMap((c) => [c, ...(c.replies || [])])
        .find((c) => c.id === commentId);

      if (currentComment && currentComment.isLiked) {
        await postService.likeComment(commentId);
      } else {
        await postService.unlikeComment(commentId);
      }
    } catch (error) {
      console.error("Error toggling comment like:", error);
      // Revert optimistic update on error
      const response = await postService.getComments(videoId);
      const commentsData = Array.isArray(response)
        ? response
        : response.data?.comments || response.data || [];

      const parentComments = commentsData.filter(
        (comment) => !comment.parent_id
      );
      const replies = commentsData.filter((comment) => comment.parent_id);

      const transformedComments = parentComments.map((comment) => {
        const commentReplies = replies
          .filter(
            (reply) => reply.parent_id.toString() === comment._id.toString()
          )
          .map((reply) => ({
            id: reply._id,
            text: reply.content,
            userId: reply.user_id,
            username: reply.user?.username || `user_${reply.user_id}`,
            avatarUrl:
              reply.user?.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.user_id}`,
            timestamp: new Date(reply.createdAt).getTime(),
            likes: reply.likes_count || 0,
            isLiked: reply.isLiked || false,
          }));

        return {
          id: comment._id,
          text: comment.content,
          userId: comment.user_id,
          username: comment.user?.username || `user_${comment.user_id}`,
          avatarUrl:
            comment.user?.avatar_url ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`,
          timestamp: new Date(comment.createdAt).getTime(),
          likes: comment.likes_count || 0,
          isLiked: comment.isLiked || false,
          replies: commentReplies,
        };
      });

      setComments(transformedComments);
    }
  };

  const handleReply = (
    commentId,
    username,
    isReplyToReply = false,
    parentCommentId = null
  ) => {
    // If replying to a reply, use the parent comment ID instead
    const targetCommentId = isReplyToReply ? parentCommentId : commentId;
    setReplyingTo(targetCommentId);
    setCommentText(`@${username} `);

    // Focus input
    if (inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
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

  const toggleExpandReplies = (commentId) => {
    setExpandedComments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const getVisibleReplies = (comment) => {
    if (!comment.replies || comment.replies.length === 0) return [];

    const isExpanded = expandedComments.has(comment.id);
    if (isExpanded || comment.replies.length <= INITIAL_REPLIES_SHOW) {
      return comment.replies;
    }

    return comment.replies.slice(0, INITIAL_REPLIES_SHOW);
  };

  return (
    <div className="fixed inset-0 md:relative flex flex-col h-full md:h-screen bg-white md:border-l border-gray-100 shadow-xl">
      {/* Mobile: Swipe indicator */}
      <div className="md:hidden w-12 h-1 bg-gray-300 rounded-full mx-auto mt-2 mb-1 flex-shrink-0"></div>
      <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
        <h3 className="font-bold">Bình luận ({getTotalCommentCount()})</h3>
        <button onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain min-h-0">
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
                    onClick={() =>
                      handleProfileClick(comment.userId, comment.username)
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-semibold text-sm cursor-pointer hover:underline"
                        onClick={() =>
                          handleProfileClick(comment.userId, comment.username)
                        }
                      >
                        {comment.username}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTimestamp(comment.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-800 mt-1 break-words">
                      {renderCommentText(comment.text)}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <button
                        onClick={() =>
                          isLoggedIn && handleToggleCommentLike(comment.id)
                        }
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#FE2C55] transition-colors"
                      >
                        <Heart
                          size={14}
                          className={
                            comment.isLiked
                              ? "fill-[#FE2C55] text-[#FE2C55]"
                              : ""
                          }
                        />
                        {comment.likes > 0 && <span>{comment.likes}</span>}
                      </button>
                      <button
                        onClick={() =>
                          isLoggedIn
                            ? handleReply(comment.id, comment.username)
                            : handleLoginClick()
                        }
                        className="text-xs text-gray-500 hover:text-gray-700 transition-colors font-semibold"
                      >
                        Trả lời
                      </button>
                      {comment.replies?.length > 0 && (
                        <span className="text-xs text-gray-400">
                          {comment.replies.length} câu trả lời
                        </span>
                      )}
                      {/* Report button - only show if not own comment */}
                      {currentUser && comment.userId !== currentUser.id && (
                        <ReportButton
                          reportedType="comment"
                          reportedId={comment.id}
                          reportedTitle={`Comment từ ${comment.username}`}
                          variant="text"
                          className="!text-xs !px-2 !py-0.5"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="ml-11 space-y-3">
                    <div className="border-l-2 border-gray-100 pl-4 space-y-3">
                      {getVisibleReplies(comment).map((reply) => (
                        <div key={reply.id} className="flex gap-3 group">
                          <img
                            src={reply.avatarUrl}
                            className="w-6 h-6 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                            alt={reply.username}
                            onClick={() =>
                              handleProfileClick(reply.userId, reply.username)
                            }
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="font-semibold text-xs cursor-pointer hover:underline"
                                onClick={() =>
                                  handleProfileClick(
                                    reply.userId,
                                    reply.username
                                  )
                                }
                              >
                                {reply.username}
                              </span>
                              <span className="text-xs text-gray-400">
                                {formatTimestamp(reply.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs text-gray-800 mt-1 break-words">
                              {renderCommentText(reply.text)}
                            </p>
                            <div className="flex items-center gap-4 mt-1">
                              <button
                                onClick={() =>
                                  isLoggedIn &&
                                  handleToggleCommentLike(
                                    reply.id,
                                    true,
                                    comment.id
                                  )
                                }
                                className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#FE2C55] transition-colors"
                              >
                                <Heart
                                  size={12}
                                  className={
                                    reply.isLiked
                                      ? "fill-[#FE2C55] text-[#FE2C55]"
                                      : ""
                                  }
                                />
                                {reply.likes > 0 && <span>{reply.likes}</span>}
                              </button>
                              <button
                                onClick={() =>
                                  isLoggedIn
                                    ? handleReply(
                                        reply.id,
                                        reply.username,
                                        true,
                                        comment.id
                                      )
                                    : handleLoginClick()
                                }
                                className="text-xs text-gray-500 hover:text-gray-700 transition-colors font-semibold"
                              >
                                Trả lời
                              </button>
                              {/* Report button - only show if not own reply */}
                              {currentUser &&
                                reply.userId !== currentUser.id && (
                                  <ReportButton
                                    reportedType="comment"
                                    reportedId={reply.id}
                                    reportedTitle={`Reply từ ${reply.username}`}
                                    variant="text"
                                    className="!text-xs !px-2 !py-0.5"
                                  />
                                )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Show More/Less Button */}
                    {comment.replies.length > INITIAL_REPLIES_SHOW && (
                      <button
                        onClick={() => toggleExpandReplies(comment.id)}
                        className="text-xs font-semibold text-gray-600 hover:text-gray-800 transition-colors pl-4 flex items-center gap-1"
                      >
                        {expandedComments.has(comment.id) ? (
                          <>
                            <span>Ẩn bớt</span>
                          </>
                        ) : (
                          <>
                            <span>
                              Xem thêm{" "}
                              {comment.replies.length - INITIAL_REPLIES_SHOW}{" "}
                              câu trả lời
                            </span>
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t flex-shrink-0 bg-white">
        {isLoggedIn ? (
          <div className="space-y-2 relative">
            {replyingTo && (
              <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                <span className="text-xs text-gray-600">
                  Đang trả lời @
                  {comments
                    .flatMap((c) => [c, ...(c.replies || [])])
                    .find((c) => c.id === replyingTo)?.username || "người dùng"}
                  ...
                </span>
                <button
                  onClick={cancelReply}
                  className="text-xs text-[#FE2C55] hover:text-[#e62a4d] font-semibold"
                >
                  Hủy
                </button>
              </div>
            )}

            {/* Mention Suggestions Dropdown */}
            {showMentionSuggestions && mentionSuggestions.length > 0 && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto z-50">
                {mentionSuggestions.map((user, index) => (
                  <div
                    key={user.user_id}
                    className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                      index === selectedSuggestionIndex
                        ? "bg-gray-100"
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => selectMentionSuggestion(user)}
                    onMouseEnter={() => setSelectedSuggestionIndex(index)}
                  >
                    <img
                      src={
                        user.avatar_url ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.user_id}`
                      }
                      alt={user.username}
                      className="w-8 h-8 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold truncate">
                          {user.username}
                        </span>
                        {user.is_verified && (
                          <svg
                            className="w-4 h-4 text-blue-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 truncate block">
                        {user.display_name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                placeholder={
                  replyingTo ? "Viết câu trả lời..." : "Thêm bình luận..."
                }
                className="flex-1 bg-gray-100 p-3 rounded-full outline-none text-sm focus:ring-2 focus:ring-[#FE2C55] transition-all"
                value={commentText}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                onClick={(e) => setCursorPosition(e.target.selectionStart)}
              />
              <button
                onClick={handleSendComment}
                disabled={!commentText.trim() || loading}
                className={`p-3 rounded-full transition-all ${
                  commentText.trim() && !loading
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
