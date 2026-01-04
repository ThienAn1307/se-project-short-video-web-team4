"use client";
import { createContext, useContext, useState, useEffect } from "react";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // [API] Hàm fetch dữ liệu từ Backend
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      // Giả lập delay mạng
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock Data (Sau này thay bằng: const res = await api.get('/notifications');)
      const mockData = [
        {
          id: 1,
          type: "like",
          users: ["linh123", "angiuuu"],
          count: 4,
          content: "đã thích video của bạn.",
          time: "7 giờ trước",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=linh123",
          thumbnail: "/images/video-thumb-1.jpg"
        },
        {
          id: 2,
          type: "comment_reply",
          users: ["sambuchu"],
          content: "đã trả lời bình luận của bạn: 'Hay quá xá'",
          time: "8 giờ trước",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sambuchu",
          thumbnail: "/images/video-thumb-2.jpg"
        },
        {
          id: 3,
          type: "follow",
          users: ["TuanQl"],
          content: "đã bắt đầu follow bạn.",
          time: "2025-07-13",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TuanQl",
          isFriend: true
        },
        // ... thêm data mẫu khác
      ];
      setNotifications(mockData);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Gọi API khi mở drawer lần đầu (hoặc real-time socket sau này)
  useEffect(() => {
    if (isNotificationOpen && notifications.length === 0) {
        fetchNotifications();
    }
  }, [isNotificationOpen]);

  const openNotification = () => setIsNotificationOpen(true);
  const closeNotification = () => setIsNotificationOpen(false);

  // Filter logic (hoặc gọi API filter tuỳ backend)
  const filteredNotifications = activeTab === "All" 
    ? notifications 
    : activeTab === "Likes" 
      ? notifications.filter(n => n.type === "like")
      : activeTab === "Comments"
      ? notifications.filter(n => n.type === "comment" || n.type === "comment_reply")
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
        setActiveTab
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