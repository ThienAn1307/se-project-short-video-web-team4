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
              {/* Giả lập online status (sau này có thể nối socket presence) */}
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                 <h3 className="font-bold text-gray-900 truncate pr-2 text-base">{conv.name}</h3>
                 <span className="text-xs text-gray-500 whitespace-nowrap">{conv.time}</span>
              </div>
              <p className={`text-sm truncate ${conv.id === selectedId ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                {conv.lastMessage || "Bắt đầu trò chuyện"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversationList;
