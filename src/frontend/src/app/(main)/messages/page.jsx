"use client";
import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ConversationList from '../../../components/messages/ConversationList';
import ChatWindow from '../../../components/messages/ChatWindow';
import { messageService } from '../../../services/messageService';
import { userService } from '../../../services/userService';
import { useMessage } from '../../../context/MessageContext';
import io from 'socket.io-client';

const SOCKET_URL = "http://localhost:5000"; 

function MessagesContent() {
    const router = useRouter();
    const searchParams = useSearchParams(); 
    const conversationParam = searchParams.get('conversation');

    const [selectedChatId, setSelectedChatId] = useState(null);
    const [showChatOnMobile, setShowChatOnMobile] = useState(false);
    
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    const socketRef = useRef(null);
    const userCacheRef = useRef({});
    const { refreshUnreadCount } = useMessage();

  const fetchUserInfo = async (userId) => {
    if (!userId) return { display_name: "Unknown", avatar_url: "/default-avatar.png" };
    
    // Kiểm tra cache
    if (userCacheRef.current[userId]) {
        return userCacheRef.current[userId];
    }

    try {
        const response = await userService.getUserProfile(userId);
        const userData = response.data || response;
        userCacheRef.current[userId] = userData; // Lưu vào cache
        return userData;
    } catch (error) {
        console.warn(`Could not fetch user ${userId}`, error);
        // Fallback data
        const fallback = {
            display_name: `User ${userId}`,
            username: `user_${userId}`,
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`
        };
        userCacheRef.current[userId] = fallback;
        return fallback;
    }
  };  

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
            const formattedPromises = res.map(async (c) => {
                const partnerId = c.participants.find(pid => String(pid) !== String(user.user_id || user.id));
                const partnerInfo = await fetchUserInfo(partnerId);

                const lastMsg = c.lastMessage || {};
                const isMyMessage = String(lastMsg.sender) === String(user.user_id || user.id);
                const isRead = lastMsg.readBy?.includes(user.user_id || user.id);
                const isUnread = !isMyMessage && !isRead;

                return {
                    id: c._id,
                    name: partnerInfo.display_name || partnerInfo.username || `User ${partnerId}`,
                    avatar: partnerInfo.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerId}`,
                    lastMessage: lastMsg.text || (lastMsg.createdAt ? "Đã gửi một file" : "Bắt đầu trò chuyện"),
                    time: new Date(c.lastMessageAt).toLocaleDateString('vi-VN'),
                    isUnread: isUnread,
                    raw: c
                };
            });
            const formatted = await Promise.all(formattedPromises);
            setConversations(formatted);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { if(currentUser) fetchConversations(currentUser); }, [currentUser]);

    const loadConversationData = useCallback((id) => {
        if (!id) return;
        
        if (socketRef.current) {
            if (selectedChatId && selectedChatId !== id) {
                socketRef.current.emit("conversation:leave", selectedChatId);
                socketRef.current.emit("typing:stop", { conversationId: selectedChatId }); 
            }
            socketRef.current.emit("conversation:join", id);
            socketRef.current.emit("message:read", { conversationId: id });
        }

        setSelectedChatId(id);
        setShowChatOnMobile(true);
        setIsTyping(false); 
        
        // Fetch tin nhắn
        messageService.getMessages(id, { limit: 50 })
            .then(res => setMessages(res.reverse()))
            .catch(err => console.error(err));

        setTimeout(() => {
            refreshUnreadCount();
        }, 1000);

    }, [selectedChatId, refreshUnreadCount]); 

    useEffect(() => {
        if (conversationParam && conversations.length > 0) {
            if (conversationParam !== selectedChatId) {
                loadConversationData(conversationParam);
            }
        }
    }, [conversationParam, conversations, selectedChatId, loadConversationData]);

    const handleConversationClick = (id) => {
        router.push(`/messages?conversation=${id}`, { scroll: false });
    };

    useEffect(() => {
        if (!socketRef.current || !selectedChatId) return;
        const socket = socketRef.current;

        const handleNewMessage = (msg) => {
            if (msg.conversation === selectedChatId || msg.conversation?._id === selectedChatId) {
                setMessages(prev => [...prev, msg]);
                socket.emit("message:read", { conversationId: selectedChatId });

                fetchConversations();
            }
        };

        const handleRead = ({ conversationId, userId }) => {
            setMessages(prev => prev.map(m => {
                const currentReadBy = m.readBy || [];
                if (!currentReadBy.includes(userId)) return { ...m, readBy: [...currentReadBy, userId] };
                return m;
            }));

            setConversations(prev => prev.map(c => {
                if (c.id === conversationId) {
                    if (String(userId) === String(currentUser?.user_id || currentUser?.id)) {
                        return { ...c, isUnread: false };
                    }
                }
                return c;
            }));
        };

        const handleTypingStart = ({ conversationId, userId }) => {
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

    const handleSendMessage = async (text) => {
        if (!selectedChatId || !socketRef.current) return;
        socketRef.current.emit("message:send", { conversationId: selectedChatId, text, attachments: [] });
        socketRef.current.emit("typing:stop", { conversationId: selectedChatId });
    };

    const activeChat = conversations.find(c => c.id === selectedChatId);

    return (
        <div className="flex w-full h-screen bg-white overflow-hidden">
        
        <ConversationList 
            conversations={conversations} 
            selectedId={selectedChatId}
            onSelect={handleConversationClick} 
            // onSelect={handleSelectChat}
            isOpen={!showChatOnMobile} 
        />

        <ChatWindow 
            activeChat={activeChat} 
            messages={messages} 
            currentUserId={currentUser?.user_id || currentUser?.id}
            onSendMessage={handleSendMessage}
            onBack={() => setShowChatOnMobile(false)}
            isOpen={showChatOnMobile}
            isTyping={isTyping}
            onTypingStart={() => socketRef.current?.emit("typing:start", { conversationId: selectedChatId })}
            onTypingStop={() => socketRef.current?.emit("typing:stop", { conversationId: selectedChatId })}
        />
        </div>
    );
}

export default function MessagesPage() {
    return (
    <Suspense fallback={<div className="flex w-full h-screen items-center justify-center">Đang tải tin nhắn...</div>}>
        <MessagesContent />
    </Suspense>
  );
}
