"use client";
import { createContext, useContext, useState, useEffect } from "react";

const CommentsContext = createContext();

export function CommentsProvider({ children }) {
  // Structure: { videoId: [comments] }
  const [videoComments, setVideoComments] = useState({});

  // Load từ localStorage khi mount
  useEffect(() => {
    const saved = localStorage.getItem("videoComments");
    if (saved) {
      try {
        setVideoComments(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load comments:", e);
      }
    }
  }, []);

  // Save vào localStorage khi thay đổi
  useEffect(() => {
    if (Object.keys(videoComments).length > 0) {
      localStorage.setItem("videoComments", JSON.stringify(videoComments));
    }
  }, [videoComments]);

  const getComments = (videoId) => {
    return videoComments[videoId] || [];
  };

  const addComment = (videoId, comment) => {
    setVideoComments(prev => ({
      ...prev,
      [videoId]: [comment, ...(prev[videoId] || [])]
    }));
  };

  const addReply = (videoId, commentId, reply) => {
    setVideoComments(prev => ({
      ...prev,
      [videoId]: (prev[videoId] || []).map(c =>
        c.id === commentId
          ? { ...c, replies: [...(c.replies || []), reply] }
          : c
      )
    }));
  };

  const toggleCommentLike = (videoId, commentId, isReply = false, parentId = null) => {
    setVideoComments(prev => {
      const comments = prev[videoId] || [];
      
      if (isReply) {
        return {
          ...prev,
          [videoId]: comments.map(c =>
            c.id === parentId
              ? {
                  ...c,
                  replies: c.replies.map(r =>
                    r.id === commentId
                      ? { ...r, likes: r.isLiked ? r.likes - 1 : r.likes + 1, isLiked: !r.isLiked }
                      : r
                  )
                }
              : c
          )
        };
      } else {
        return {
          ...prev,
          [videoId]: comments.map(c =>
            c.id === commentId
              ? { ...c, likes: c.isLiked ? c.likes - 1 : c.likes + 1, isLiked: !c.isLiked }
              : c
          )
        };
      }
    });
  };

  // Cập nhật avatar của user trong tất cả comments và replies
  const updateUserAvatar = (username, newAvatarUrl) => {
    setVideoComments(prev => {
      const updated = {};
      
      // Duyệt qua tất cả video IDs
      for (const videoId in prev) {
        updated[videoId] = prev[videoId].map(comment => {
          // Cập nhật avatar của comment nếu username khớp
          const updatedComment = comment.username === username 
            ? { ...comment, avatarUrl: newAvatarUrl }
            : comment;
          
          // Cập nhật avatar trong replies
          if (updatedComment.replies && updatedComment.replies.length > 0) {
            updatedComment.replies = updatedComment.replies.map(reply =>
              reply.username === username
                ? { ...reply, avatarUrl: newAvatarUrl }
                : reply
            );
          }
          
          return updatedComment;
        });
      }
      
      return updated;
    });
  };

  return (
    <CommentsContext.Provider
      value={{
        getComments,
        addComment,
        addReply,
        toggleCommentLike,
        updateUserAvatar
      }}
    >
      {children}
    </CommentsContext.Provider>
  );
}

export const useComments = () => {
  const context = useContext(CommentsContext);
  if (!context) {
    throw new Error("useComments must be used within CommentsProvider");
  }
  return context;
};
