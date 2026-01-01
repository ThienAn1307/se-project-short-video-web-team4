"use client";
import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'; // <--- 1. Import Router
import { Image as ImageIcon, Smile, Send, ArrowLeft } from 'lucide-react';

const ChatWindow = ({ activeChat, messages, onSendMessage, onBack, isOpen }) => {
  const scrollRef = useRef(null);
  const router = useRouter(); 

  // Auto scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChat]);

  const handleViewProfile = (e) => {
    e.stopPropagation(); 
    if (activeChat?.id) {
      router.push(`/profile/${activeChat.id}`); 
    }
  };

  if (!activeChat) {
    return (
       <div className={`
         flex-1 items-center justify-center bg-gray-50
         ${isOpen ? 'flex' : 'hidden md:flex'}
       `}>
         <span className="text-gray-400">Chọn một tin nhắn để bắt đầu</span>
       </div>
    );
  }

  return (
    <div 
      className={`
        flex-1 flex-col h-full bg-white relative
        ${isOpen ? 'flex' : 'hidden md:flex'}
      `}
    >
      {/* Header Chat */}
      <div className="h-[72px] border-b border-gray-200 flex items-center justify-between pr-4 pl-[72px] md:px-6 bg-white shrink-0">
          <div className="flex items-center gap-3">
              {/* Nút Back: Chỉ hiện ở Mobile */}
              <button 
                onClick={onBack}
                className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-full text-gray-700"
              >
                <ArrowLeft size={24} />
              </button>

              <div 
                onClick={handleViewProfile}
                className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 relative flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
              >
                 <img src={activeChat.avatar} alt="avatar" className="w-full h-full object-cover" />
              </div>
              
              <div 
                onClick={handleViewProfile}
                className="min-w-0 cursor-pointer group"
              >
                  <h2 className="font-bold text-lg leading-tight text-gray-900 truncate group-hover:underline">
                    {activeChat.name}
                  </h2>
                  <p className="text-sm text-gray-500 truncate">@{activeChat.username}</p>
              </div>
          </div>
      </div>

      {/* Body Chat */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-white space-y-6" ref={scrollRef}>
          <div className="flex justify-center my-4">
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">Ngày 4 tháng 2 năm 2025</span>
          </div>

          {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-3 ${msg.senderId === 'me' ? 'justify-end' : 'justify-start'}`}>
                  
                  {msg.senderId !== 'me' && (
                      <div 
                        onClick={handleViewProfile}
                        className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 mt-auto flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                      >
                          <img src={msg.userAvatar} alt="partner" className="w-full h-full object-cover" />
                      </div>
                  )}

                  <div className="max-w-[75%] md:max-w-[70%]">
                      {msg.type === 'video_share' ? (
                          <div className="rounded-xl overflow-hidden border border-gray-200 bg-black relative group cursor-pointer w-[180px] md:w-[200px] aspect-[9/16]">
                              <img src={msg.videoThumbnail} alt="Shared video" className="w-full h-full object-cover opacity-90" />
                              <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                                       <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1"></div>
                                  </div>
                              </div>
                          </div>
                      ) : (
                          <div className={`p-3 px-4 rounded-2xl text-[15px] leading-relaxed ${
                              msg.senderId === 'me' 
                              ? 'bg-[#FE2C55] text-white rounded-br-none' 
                              : 'bg-gray-100 text-gray-900 rounded-bl-none'
                          }`}>
                              {msg.content}
                          </div>
                      )}
                  </div>
              </div>
          ))}
      </div>

      {/* Footer Input */}
      <div className="p-3 md:p-4 border-t border-gray-200 bg-white shrink-0">
          <div className="flex items-center gap-2 md:gap-3 bg-gray-100 rounded-full px-2 py-2">
              <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors"><ImageIcon size={22} /></button>
              
              <input 
                  type="text" 
                  placeholder="Gửi tin nhắn..." 
                  className="flex-1 bg-transparent border-none outline-none text-sm font-medium placeholder-gray-500 text-gray-900 ml-2"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        onSendMessage(e.target.value);
                        e.target.value = '';
                    }
                  }}
              />

              <button className="hidden md:block p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors"><Smile size={22} /></button>
              <button className="p-2 text-[#FE2C55] hover:bg-pink-50 rounded-full transition-colors"><Send size={22} /></button>
          </div>
      </div>
    </div>
  );
};

export default ChatWindow;