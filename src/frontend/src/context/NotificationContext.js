"use client";
import { createContext, useContext, useState } from "react";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All"); // All, Likes, Comments, Mentions, Followers

  const notifications = [
    {
      id: 1,
      type: "like",
      users: ["linh123", "angiuuu"],
      count: 4,
      content: "đã thích video của bạn.",
      time: "7 giờ trước",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=linh123",
      thumbnail: "/images/video-thumb-1.jpg" // Placeholder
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
    {
      id: 4,
      type: "system",
      title: "System Notifications",
      content: "Screen time: Review and manage your screen time.",
      avatar: null, // Icon hệ thống
      isSystem: true
    },
    {
      id: 5,
      type: "comment",
      users: ["minhquan040593"],
      content: "đã bình luận: 'Người ta ko hiểu thì tui biết làm sao...'",
      time: "2025-06-10",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=minhquan",
      thumbnail: "/images/video-thumb-3.jpg"
    }
  ];

  const openNotification = () => setIsNotificationOpen(true);
  const closeNotification = () => setIsNotificationOpen(false);

  // Filter logic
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