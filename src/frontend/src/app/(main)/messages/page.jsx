"use client";
import React, { useState } from 'react';
import ConversationList from '../../../components/messages/ConversationList';
import ChatWindow from '../../../components/messages/ChatWindow';

export default function MessagesPage() {
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [conversations] = useState([
    { id: 1, name: "No money no life", username: "toi_can_tien", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", lastMessage: "Đã chia sẻ một video.", time: "4/2/2025", isOnline: true },
    { id: 2, name: "Nô lệ của deadline", username: "deadline_king", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka", lastMessage: "Chào bạn...", time: "4/2/2025", isOnline: false }
  ]);

  const [messages, setMessages] = useState([
    { id: 1, senderId: 'other', type: 'video_share', videoThumbnail: 'https://images.unsplash.com/photo-1574347712318-77114b09c855?q=80&w=400&auto=format&fit=crop', time: '15:25', userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" }
  ]);

  const activeChat = conversations.find(c => c.id === selectedChatId);

  // Khi click vào một user trong danh sách
  const handleSelectChat = (id) => {
    setSelectedChatId(id);
    setShowChatOnMobile(true); // Mobile: Chuyển sang màn hình Chat
  };

  // Khi bấm nút Back trên Mobile
  const handleBackToMobileList = () => {
    setShowChatOnMobile(false); // Mobile: Quay về màn hình List
  };

  const handleSendMessage = (text) => {
     if (!text.trim()) return;
     const newMsg = { id: Date.now(), senderId: 'me', type: 'text', content: text, time: 'Now' };
     setMessages([...messages, newMsg]);
  };

  return (
    <div className="flex w-full h-full bg-white">
      <ConversationList 
         conversations={conversations} 
         selectedId={selectedChatId} 
         onSelect={handleSelectChat}
         isOpen={!showChatOnMobile} 
      />

      <ChatWindow 
         activeChat={activeChat} 
         messages={messages} 
         onSendMessage={handleSendMessage}
         onBack={handleBackToMobileList}
         isOpen={showChatOnMobile}
      />
      
    </div>
  );
}