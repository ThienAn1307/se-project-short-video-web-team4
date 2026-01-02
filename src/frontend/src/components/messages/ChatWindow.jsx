"use client";
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Image as ImageIcon, Smile, Send, ArrowLeft , Loader2 } from 'lucide-react';

const ChatWindow = ({ 
    activeChat, 
    messages, 
    onSendMessage, 
    onBack, 
    isOpen, 
    currentUserId,
    onUploadFile,
    isTyping,          
    onTypingStart,   
    onTypingStop,      
    isUploading
}) => {
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const router = useRouter(); 
  const [inputText, setInputText] = useState("");
  const typingTimeoutRef = useRef(null); // Ref để debounce typing

  // Auto scroll logic (thêm isTyping vào dependency để khi hiện typing nó cũng scroll)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChat, isTyping, isUploading]);

  const handleViewProfile = (e) => {
    e.stopPropagation(); 
    const partnerId = activeChat?.raw?.participants?.find(id => String(id) !== String(currentUserId));
    if (partnerId) {
      router.push(`/profile/${partnerId}`); 
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
    if (onTypingStop) onTypingStop(); // Stop typing ngay khi gửi
  };

  // Xử lý Typing logic
  const handleInputChange = (e) => {
      setInputText(e.target.value);

      // Nếu đang gõ -> Gửi signal start
      if (onTypingStart) onTypingStart();

      // Debounce: Sau 2s không gõ thì gửi signal stop
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
          if (onTypingStop) onTypingStop();
      }, 2000);
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if(files.length > 0 && onUploadFile) {
        await onUploadFile(files[0]); 
    }
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!activeChat) {
    return (
       <div className={`
         flex-1 items-center justify-center bg-gray-50 h-full
         ${isOpen ? 'flex' : 'hidden md:flex'}
       `}>
         <div className="text-center text-gray-400">
            <Send className="mx-auto mb-2 opacity-50" size={48} />
            <p>Chọn một tin nhắn để bắt đầu</p>
         </div>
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
      {/* --- HEADER --- */}
      <div className="h-[72px] border-b border-gray-200 flex items-center justify-between px-4 pl-[72px] md:px-6 bg-white shrink-0">
          <div className="flex items-center gap-3">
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
                 <img src={activeChat.avatar || "/default-avatar.png"} alt="avatar" className="w-full h-full object-cover" />
              </div>
              
              <div 
                onClick={handleViewProfile}
                className="min-w-0 cursor-pointer group"
              >
                  <h2 className="font-bold text-lg leading-tight text-gray-900 truncate group-hover:underline">
                    {activeChat.name}
                  </h2>
                  <p className="text-sm text-gray-500 truncate">@{activeChat.name.replace(/\s/g, '').toLowerCase()}</p>
              </div>
          </div>
      </div>

      {/* --- BODY --- */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-white space-y-6" ref={scrollRef}>
          <div className="flex justify-center my-4">
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                {new Date().toLocaleDateString('vi-VN')}
              </span>
          </div>

          {messages.map((msg, index) => {
              const senderId = msg.sender?._id || msg.sender;
              const isMe = String(senderId) === String(currentUserId);
              
              return (
              <div key={index} className={`flex gap-3 ${isMe ? 'justify-end' : 'justify-start items-start'}`}>
                  {/* items-start để avatar nằm trên cùng ngang với tin nhắn */}
                  
                  {/* Avatar người khác */}
                  {!isMe && (
                      <div 
                        onClick={handleViewProfile}
                        className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 mt-1 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                      >
                          <img src={activeChat.avatar} alt="partner" className="w-full h-full object-cover" />
                      </div>
                  )}

                  <div className={`max-w-[75%] md:max-w-[70%] space-y-2 flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      {msg.attachments?.map((url, i) => (
                          <div key={i} className="rounded-xl overflow-hidden border border-gray-200 bg-black relative group cursor-pointer w-[180px] md:w-[200px]">
                              {url.match(/\.(mp4|webm|mov)$/i) ? (
                                  <video src={url} controls className="w-full h-full object-cover" />
                              ) : (
                                  <img src={url} alt="attachment" className="w-full h-auto object-cover" />
                              )}
                          </div>
                      ))}

                      {msg.text && (
                          <div className={`p-3 px-4 rounded-2xl text-[15px] leading-relaxed break-words ${
                              isMe 
                              ? 'bg-[#FE2C55] text-white rounded-br-none' 
                              : 'bg-gray-100 text-gray-900 rounded-bl-none'
                          }`}>
                              {msg.text}
                          </div>
                      )}
                      
                      <div className="text-[10px] text-gray-400 mt-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                          {isMe && msg.readBy?.some(id => String(id) !== String(currentUserId)) && " • Đã xem"}
                      </div>
                  </div>
              </div>
          )})}

          {/* Uploading Indicator */}
          {isUploading && (
              <div className="flex justify-end gap-2 items-center mr-4">
                  <span className="text-xs text-gray-400">Đang gửi file...</span>
                  <Loader2 className="animate-spin text-[#FE2C55]" size={20} />
              </div>
          )}

          {/* --- TYPING INDICATOR UI --- */}
          {isTyping && (
             <div className="flex gap-3 justify-start items-start">
                 <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 mt-1 flex-shrink-0">
                     <img src={activeChat.avatar} alt="typing..." className="w-full h-full object-cover opacity-50" />
                 </div>
                 <div className="bg-gray-100 p-3 px-4 rounded-2xl rounded-bl-none">
                    <div className="flex gap-1 h-full items-center">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                    </div>
                 </div>
             </div>
          )}
      </div>

      {/* --- FOOTER --- */}
      <div className="p-3 md:p-4 border-t border-gray-200 bg-white shrink-0">
          <div className="flex items-center gap-2 md:gap-3 bg-gray-100 rounded-full px-2 py-2">
              <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  disabled={isUploading}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 rounded-full transition-colors ${isUploading ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-200'}`}
                disabled={isUploading}
              >
                  <ImageIcon size={22} />
              </button>
              
              <input 
                  type="text" 
                  value={inputText}
                  onChange={handleInputChange} // Sử dụng hàm mới có logic Typing
                  placeholder="Gửi tin nhắn..." 
                  className="flex-1 bg-transparent border-none outline-none text-sm font-medium placeholder-gray-500 text-gray-900 ml-2"
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  disabled={isUploading}
              />

              {/* <button className="hidden md:block p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors"><Smile size={22} /></button> */}
              
              <button 
                onClick={handleSend}
                disabled={!inputText.trim() || isUploading}
                className={`p-2 rounded-full transition-colors ${inputText.trim() ? 'text-[#FE2C55] hover:bg-pink-50' : 'text-gray-400'}`}
              >
                  <Send size={22} />
              </button>
          </div>
      </div>
    </div>
  );
};

export default ChatWindow;