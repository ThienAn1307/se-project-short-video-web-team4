"use client";
import React, { useState, useEffect, useRef } from 'react';
import ConversationList from '../../../components/messages/ConversationList';
import ChatWindow from '../../../components/messages/ChatWindow';
import { messageService } from '../../../services/messageService';
import { uploadService } from '../../../services/uploadService';
import io from 'socket.io-client';

const SOCKET_URL = "http://localhost:5000"; 

export default function MessagesPage() {
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isTyping, setIsTyping] = useState(false); // State Typing

  // Thêm state này để hiển thị loading
  const [isUploading, setIsUploading] = useState(false);

  const socketRef = useRef(null);

  useEffect(() => {
    const userStored = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("accessToken");
    setCurrentUser(userStored);

    if (token) {
        socketRef.current = io(SOCKET_URL, { auth: { token } });
        socketRef.current.on("notification:new", () => {
             fetchConversations(userStored);
        });
    }
    return () => socketRef.current?.disconnect();
  }, []);

  const fetchConversations = async (user = currentUser) => {
      if (!user) return;
      try {
          const res = await messageService.getConversations({ limit: 20 });
          const formatted = res.map(c => {
              const partnerId = c.participants.find(pid => String(pid) !== String(user.user_id || user.id));
              return {
                  id: c._id,
                  name: `User ${partnerId}`,
                  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerId}`,
                  lastMessage: "...", 
                  time: new Date(c.lastMessageAt).toLocaleDateString('vi-VN'),
                  raw: c
              };
          });
          setConversations(formatted);
      } catch (err) { console.error(err); }
  };

  useEffect(() => { if(currentUser) fetchConversations(currentUser); }, [currentUser]);

  const handleSelectChat = (id) => {
      if (socketRef.current) {
          if (selectedChatId) {
             socketRef.current.emit("conversation:leave", selectedChatId);
             socketRef.current.emit("typing:stop", { conversationId: selectedChatId }); // Stop typing phòng cũ
          }
          socketRef.current.emit("conversation:join", id);
          socketRef.current.emit("message:read", { conversationId: id });
      }

      setSelectedChatId(id);
      setShowChatOnMobile(true);
      fetchMessages(id);
      setIsTyping(false); // Reset typing state khi đổi chat
  };

  const fetchMessages = async (convId) => {
      try {
          const res = await messageService.getMessages(convId, { limit: 50 });
          setMessages(res.reverse());
      } catch (error) { console.error(error); }
  };

  useEffect(() => {
      if (!socketRef.current || !selectedChatId) return;
      const socket = socketRef.current;

      const handleNewMessage = (msg) => {
          if (msg.conversation === selectedChatId || msg.conversation?._id === selectedChatId) {
              setMessages(prev => [...prev, msg]);
              socket.emit("message:read", { conversationId: selectedChatId });
          }
      };

      const handleRead = ({ userId }) => {
           setMessages(prev => prev.map(m => {
               const currentReadBy = m.readBy || [];
               if (!currentReadBy.includes(userId)) return { ...m, readBy: [...currentReadBy, userId] };
               return m;
           }));
      };

      // --- LOGIC TYPING SOCKET ---
      const handleTypingStart = ({ conversationId, userId }) => {
          // Chỉ hiện nếu người gõ KHÁC mình và ĐÚNG phòng chat
          if (conversationId === selectedChatId && String(userId) !== String(currentUser?.user_id || currentUser?.id)) {
             setIsTyping(true);
          }
      };
      
      const handleTypingStop = ({ conversationId }) => {
          if (conversationId === selectedChatId) setIsTyping(false);
      };

      socket.on("message:new", handleNewMessage);
      socket.on("message:read", handleRead);
      socket.on("typing:start", handleTypingStart);
      socket.on("typing:stop", handleTypingStop);

      return () => {
          socket.off("message:new", handleNewMessage);
          socket.off("message:read", handleRead);
          socket.off("typing:start", handleTypingStart);
          socket.off("typing:stop", handleTypingStop);
      };
  }, [selectedChatId, currentUser]);

  const handleSendMessage = async (text, attachments = []) => {
     if (!selectedChatId || !socketRef.current) return;
     socketRef.current.emit("message:send", { conversationId: selectedChatId, text, attachments });
     // Quan trọng: Gửi xong thì báo dừng gõ luôn
     socketRef.current.emit("typing:stop", { conversationId: selectedChatId });
     fetchConversations(); 
  };

  const handleUploadAndSend = async (file) => {
      if (!file) return;
      setIsUploading(true); // Bật loading
      try {
          let result;
          if (file.type.startsWith('video/')) {
               result = await uploadService.uploadVideo(file); 
          } else {
               // Hàm này giờ đã tồn tại trong uploadService
               result = await uploadService.uploadImage(file); 
          }

          if (result && result.url) {
              handleSendMessage("", [result.url]);
          }
      } catch (error) {
          console.error("Upload failed", error);
          alert("Gửi file thất bại: " + error.message);
      } finally {
          setIsUploading(false); // Tắt loading dù thành công hay thất bại
      }
  };

  const activeChat = conversations.find(c => c.id === selectedChatId);

  // --- RENDER ---
  // Sử dụng h-screen để ép full màn hình, khắc phục lỗi hụt layout
  return (
    <div className="flex w-full h-screen bg-white overflow-hidden">
      
      <ConversationList 
         conversations={conversations} 
         selectedId={selectedChatId} 
         onSelect={handleSelectChat}
         isOpen={!showChatOnMobile} 
      />

      <ChatWindow 
         activeChat={activeChat} 
         messages={messages} 
         currentUserId={currentUser?.user_id || currentUser?.id}
         onSendMessage={handleSendMessage}
         onBack={() => setShowChatOnMobile(false)}
         isOpen={showChatOnMobile}
         onUploadFile={handleUploadAndSend}
         // Truyền props Typing xuống
         isTyping={isTyping}
         isUploading={isUploading}
         onTypingStart={() => socketRef.current?.emit("typing:start", { conversationId: selectedChatId })}
         onTypingStop={() => socketRef.current?.emit("typing:stop", { conversationId: selectedChatId })}
      />
    </div>
  );
}
