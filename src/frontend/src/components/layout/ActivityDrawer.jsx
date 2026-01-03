"use client";
import { X, MessageSquare, Heart, User, AtSign, Inbox, ChevronRight } from "lucide-react";
import { useNotification } from "../../context/NotificationContext";

export default function ActivityDrawer() {
  const { 
    isNotificationOpen, 
    closeNotification, 
    notifications, 
    activeTab, 
    setActiveTab 
  } = useNotification();

  // Danh sách các tabs filter
  const tabs = [
    { id: "All", label: "Tất cả hoạt động" },
    { id: "Likes", label: "Thích" },
    { id: "Comments", label: "Bình luận" },
    { id: "Mentions", label: "Nhắc đến" },
    { id: "Followers", label: "Follower" },
  ];

  return (
    <>
      {/* OVERLAY NỀN TỐI (Mobile) */}
      <div 
        className={`
          fixed inset-0 bg-black/50 z-[60] transition-opacity duration-300 md:hidden
          ${isNotificationOpen ? "opacity-100 visible" : "opacity-0 invisible"}
        `}
        onClick={closeNotification}
      ></div>

      {/* DRAWER CHÍNH */}
      <div 
        className={`
          fixed top-0 bg-white z-[70] h-full shadow-lg transition-all duration-300 ease-in-out border-r border-gray-100 flex flex-col
          
          /* Mobile: Full width */
          w-full left-0
          
          /* Tablet/Desktop: Width 350px, Left 72px (sau icon sidebar) */
          md:w-[360px] md:left-[72px]
          
          ${isNotificationOpen ? "translate-x-0" : "-translate-x-full md:-translate-x-[120%]"}
        `}
      >
        {/* HEADER */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-xl font-bold">Thông báo</h2>
            {/* Nút đóng chỉ hiện ở mobile, desktop click ra ngoài hoặc click lại icon để đóng */}
            <button onClick={closeNotification} className="md:hidden p-2 bg-gray-100 rounded-full">
                <X size={20} />
            </button>
        </div>

        {/* TABS SCROLL NGANG */}
        <div className="px-2 py-2 flex gap-2 overflow-x-auto no-scrollbar border-b border-gray-50">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                        px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors
                        ${activeTab === tab.id 
                            ? "bg-black text-white" 
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"}
                    `}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* DANH SÁCH THÔNG BÁO */}
        <div className="flex-1 overflow-y-auto p-0">
            {notifications.length > 0 ? (
                <div className="flex flex-col">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-500 mt-2">Trước đây</p>
                    
                    {notifications.map((item) => (
                        <div key={item.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors group relative">
                            
                            {/* Avatar / Icon */}
                            <div className="relative flex-shrink-0">
                                {item.isSystem ? (
                                    <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center">
                                        <Inbox size={24} />
                                    </div>
                                ) : (
                                    <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden border border-gray-100">
                                        <img src={item.avatar} alt="user" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                
                                {/* Badge Icon loại thông báo (Optional) */}
                                {!item.isSystem && (
                                    <div className={`
                                        absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white text-white text-[10px]
                                        ${item.type === 'like' ? 'bg-[#FE2C55]' : item.type === 'comment' ? 'bg-blue-500' : 'bg-green-500'}
                                    `}>
                                        {item.type === 'like' && <Heart size={10} fill="white" />}
                                        {(item.type === 'comment' || item.type === 'comment_reply') && <MessageSquare size={10} fill="white" />}
                                        {item.type === 'follow' && <User size={10} fill="white" />}
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pr-12">
                                <p className="text-sm text-gray-900 leading-snug">
                                    <span className="font-bold mr-1">
                                        {item.isSystem ? item.title : (
                                            item.users.length > 1 
                                            ? `${item.users[0]}, ${item.users[1]} và ${item.count} người khác`
                                            : item.users[0]
                                        )}
                                    </span>
                                    <span className="text-gray-700">{item.content}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">{item.time}</p>
                                
                                {/* Nút Follow Back nếu là Follow notification */}
                                {item.type === 'follow' && (
                                    <button className="mt-2 px-4 py-1.5 bg-[#FE2C55] text-white text-sm font-semibold rounded-md hover:bg-[#E6284C]">
                                        Follow lại
                                    </button>
                                )}
                            </div>

                            {/* Thumbnail Video hoặc Icon mũi tên */}
                            <div className="absolute right-3 top-3">
                                {item.thumbnail ? (
                                    <div className="w-10 h-14 bg-gray-200 rounded overflow-hidden">
                                        <img src={item.thumbnail} alt="thumb" className="w-full h-full object-cover" />
                                    </div>
                                ) : (
                                    <div className="mt-2 text-gray-400">
                                        {item.isSystem && <ChevronRight size={16} />}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <Inbox size={48} className="mb-2 opacity-50" />
                    <p>Không có thông báo mới</p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}