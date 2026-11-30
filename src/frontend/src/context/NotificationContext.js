"use client";
import { SOCKET_URL } from "@/lib/config";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { notificationService } from "../services/notificationService";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const { user, isLoggedIn } = useAuth();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const socketRef = useRef(null);

  const mapNotificationToUI = (notif) => {
    // Map Actor (Người gửi)
    const actorName = notif.actor?.display_name || notif.actor?.username || "Người dùng";
    const actorAvatar = notif.actor?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${notif.actor?.user_id}`;
    
    // Map Content
    let contentText = notif.content; 
    if (notif.type === 'like') contentText = "đã thích video của bạn";
    if (notif.type === 'follow') contentText = "đã bắt đầu follow bạn";
    if (notif.type === 'comment') {
        if (notif.content === 'replied to your comment') {
            contentText = "đã trả lời bình luận của bạn";
        } else {
            contentText = "đã bình luận về video của bạn";
        }
    }
    if (notif.type === 'mention') contentText = "đã nhắc đến bạn trong một bình luận";

    const rawDate = notif.createdAt || notif.created_at;
    let timeDisplay = "Vừa xong";
    
    if (rawDate) {
        try {
            const dateObj = new Date(rawDate);
            if (!isNaN(dateObj.getTime())) {
                timeDisplay = formatDistanceToNow(dateObj, { addSuffix: true, locale: vi });
            }
        } catch (e) {
            console.error("Date format error:", e);
        }
    }

    return {
      id: notif.notification_id, 
      type: notif.type,
      users: [actorName], 
      actorId: notif.actor_id,
      avatar: actorAvatar,
      content: contentText,
      time: timeDisplay,
      isRead: notif.is_read,
      relatedId: notif.related_id,
      relatedType: notif.related_type,
      thumbnail: null,
      videoAuthor: notif.video_author,
    };
  };

  const fetchUnreadCountOnly = async () => {
      if (!isLoggedIn) return;
      try {
          const countRes = await notificationService.getUnreadCount();
          if (countRes.success) {
              // setUnreadMessageCount(countRes.data.unreadCount);
              setUnreadCount(countRes.data.unreadCount);
          }
      } catch (error) {
          console.error("Failed to fetch unread count", error);
      }
  };

  const fetchNotifications = async () => {
    if (!isLoggedIn) return;
    setIsLoading(true);
    try {
      const res = await notificationService.getNotifications({ limit: 20 });
      if (res.success) {
        const mappedData = res.data.notifications.map(mapNotificationToUI);
        setNotifications(mappedData);
      }

      fetchUnreadCountOnly();
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
      if (isLoggedIn && user) {
          fetchUnreadCountOnly();
      }
  }, [isLoggedIn, user]);

  useEffect(() => {
    if (isLoggedIn && user) {
      const socketUrl = SOCKET_URL; 
      
      socketRef.current = io(socketUrl, {
        auth: { token: localStorage.getItem("accessToken") },
      });

      socketRef.current.on("notification:new", (newNotif) => {
        if (newNotif.type === 'message') return;
        // console.log("⚡ New Notification received:", newNotif);
        const mappedNotif = mapNotificationToUI(newNotif);
        
        setNotifications((prev) => {
            const exists = prev.some(n => n.id === mappedNotif.id);
            if (exists) return prev; 
            return [mappedNotif, ...prev];
        });
        setUnreadCount((prev) => prev + 1);
      });

      return () => {
        if (socketRef.current) socketRef.current.disconnect();
      };
    }
  }, [isLoggedIn, user]);

  useEffect(() => {
    if (isNotificationOpen) {
      fetchNotifications();
    }
  }, [isNotificationOpen]);

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error(error);
    }
  };

  const openNotification = () => setIsNotificationOpen(true);
  const closeNotification = () => setIsNotificationOpen(false);

  const filteredNotifications = activeTab === "All" 
    ? notifications 
    : activeTab === "Likes" 
      ? notifications.filter(n => n.type === "like")
      : activeTab === "Comments"
      ? notifications.filter(n => n.type === "comment") 
      : activeTab === "Mentions" 
      ? notifications.filter(n => n.type === "mention")
      : activeTab === "Followers"
      ? notifications.filter(n => n.type === "follow")
      : notifications;

  return (
    <NotificationContext.Provider
      value={{
        isNotificationOpen,
        openNotification,
        closeNotification,
        notifications: filteredNotifications,
        isLoading,
        activeTab,
        setActiveTab,
        unreadCount,
        markAsRead
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotification must be used within NotificationProvider");
  return context;
};