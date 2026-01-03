"use client";
import React from 'react';

const ConversationList = ({ conversations, selectedId, onSelect, isOpen }) => {
  return (
    <div 
      className={`
        w-full md:w-[360px] border-r border-gray-200 flex-col h-full bg-white z-10
        ${isOpen ? 'flex' : 'hidden md:flex'}
      `}
    >
      {/* Header List */}
      <div className="flex items-center justify-between border-b border-gray-100 h-[72px] p-4 pl-16 md:pl-4">        
        <h1 className="text-2xl font-bold text-gray-900">Tin nhắn</h1>
      </div>

      {/* List Items */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {conversations.map((conv) => (
          <div 
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={`
              flex items-center gap-3 p-3 cursor-pointer transition-colors relative
              ${conv.id === selectedId ? 'bg-gray-100' : 'hover:bg-gray-50'}
            `}
          >
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-200 border border-gray-100">
                <img src={conv.avatar || "/default-avatar.png"} alt={conv.name} className="w-full h-full object-cover" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                 <h3 className={`truncate pr-2 text-base ${conv.isUnread ? 'font-bold text-black' : 'font-semibold text-gray-900'}`}>
                    {conv.name}
                 </h3>
                 <span className={`text-xs whitespace-nowrap ${conv.isUnread ? 'font-bold text-black' : 'text-gray-500'}`}>
                    {conv.time}
                 </span>
              </div>
              {/* Logic in đậm tin nhắn nếu chưa đọc */}
              <p className={`text-sm truncate ${
                  conv.isUnread 
                    ? 'text-black font-bold' // Chưa xem: Đậm đen
                    : conv.id === selectedId ? 'text-gray-900 font-medium' : 'text-gray-500' // Đã xem: Xám
              }`}>
                {conv.lastMessage || "Bắt đầu trò chuyện"}
              </p>
            </div>
            {conv.isUnread && (
                <div className="w-3 h-3 bg-[#FE2C55] rounded-full flex-shrink-0 ml-1"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversationList;
