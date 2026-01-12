"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { messageService } from "../services/messageService";
import { userService } from "../services/userService"; 

const MessageContext = createContext();

const SOCKET_URL = "http://localhost:5000";

export function MessageProvider({ children }) {
  const { user, isLoggedIn } = useAuth();
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const socketRef = useRef(null);

  const fetchUnreadCount = async () => {
    if (!isLoggedIn || !user) return;
    
    try {
      const conversations = await messageService.getConversations({ limit: 50 });
      
      let count = 0;
      const currentUserId = user.user_id || user.id;

      conversations.forEach(c => {
        const lastMsg = c.lastMessage || {};
        const isMyMessage = String(lastMsg.sender) === String(currentUserId);
        const isRead = lastMsg.readBy?.includes(currentUserId);
        
        if (!isMyMessage && !isRead) {
          count++;
        }
      });

      setUnreadMessageCount(count);
    } catch (error) {
      console.error("Failed to fetch unread messages:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn && user) {
      fetchUnreadCount();

      const token = localStorage.getItem("accessToken");
      if (token) {
        socketRef.current = io(SOCKET_URL, { auth: { token } });

        socketRef.current.on("notification:new", (data) => {
          if (data.type === 'message') {
            fetchUnreadCount(); 
          }
        });

        socketRef.current.on("message:read", (data) => {
        });
      }

      return () => {
        if (socketRef.current) socketRef.current.disconnect();
      };
    } else {
        setUnreadMessageCount(0);
    }
  }, [isLoggedIn, user]);

  return (
    <MessageContext.Provider
      value={{
        unreadMessageCount,
        refreshUnreadCount: fetchUnreadCount 
      }}
    >
      {children}
    </MessageContext.Provider>
  );
}

export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) throw new Error("useMessage must be used within MessageProvider");
  return context;
};