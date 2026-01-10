"use client";
import { X, MessageSquare, Heart, User, AtSign, Inbox, ChevronRight, Loader2 } from "lucide-react";
import { useNotification } from "../../context/NotificationContext";
import { notificationService } from "../../services/notificationService";
import { useRouter } from "next/navigation";

export default function ActivityDrawer() {
    const router = useRouter();
  const { 
    isNotificationOpen, 
    closeNotification, 
    notifications, 
    activeTab, 
    setActiveTab,
    isLoading,
    markAsRead
  } = useNotification();

  const tabs = [
    { id: "All", label: "Tất cả hoạt động" },
    { id: "Likes", label: "Thích" },
    { id: "Comments", label: "Bình luận" },
    { id: "Mentions", label: "Nhắc đến" },
    { id: "Followers", label: "Follower" },
  ];

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
        markAsRead(item.id);
    }

    const url = notificationService.getNotificationUrl({
        type: item.type,
        related_id: item.relatedId,
        related_type: item.relatedType,
        actor_id: item.actorId,
        videoAuthor: item.videoAuthor
    });
    
    closeNotification(); 
    router.push(url);
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-[60] transition-opacity duration-300 md:hidden ${isNotificationOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={closeNotification}
      ></div>

      {/* Drawer */}
      <div className={`fixed top-0 left-0 bg-white z-[70] h-full shadow-lg transition-all duration-300 ease-in-out border-r border-gray-100 flex flex-col w-full md:w-[360px] md:left-[72px] ${isNotificationOpen ? "translate-x-0" : "-translate-x-full md:-translate-x-[120%]"}`}>
        
        {/* Header */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-xl font-bold">Thông báo</h2>
            <button onClick={closeNotification} className="md:hidden p-2 bg-gray-100 rounded-full"><X size={20} /></button>
        </div>

        {/* Tabs */}
        <div className="px-2 py-2 flex gap-2 flex-wrap border-b border-gray-50 shrink-0 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${activeTab === tab.id ? "bg-black text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-0">
            {isLoading ? (
               <div className="flex flex-col items-center justify-center pt-10 text-gray-400 gap-2">
                  <Loader2 className="animate-spin" size={24} />
                  <span className="text-xs">Đang tải...</span>
               </div>
            ) : notifications.length > 0 ? (
                <div className="flex flex-col">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-500 mt-2">Gần đây</p>
                    {notifications.map((item) => (
                        <div 
                            key={item.id} 
                            onClick={() => handleNotificationClick(item)}
                            className={`flex items-start gap-3 p-3 cursor-pointer transition-colors relative group ${item.isRead ? 'bg-white hover:bg-gray-50' : 'bg-blue-50 hover:bg-blue-100'}`}
                        >
                            {/* Avatar & Icon Type */}
                            <div className="relative flex-shrink-0">
                                <img src={item.avatar} alt="user" className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white text-white text-[10px] ${item.type === 'like' ? 'bg-[#FE2C55]' : item.type === 'comment' ? 'bg-blue-500' : 'bg-green-500'}`}>
                                    {item.type === 'like' && <Heart size={10} fill="white" />}
                                    {(item.type === 'comment' || item.type === 'mention') && <MessageSquare size={10} fill="white" />}
                                    {item.type === 'follow' && <User size={10} fill="white" />}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pr-8">
                                <p className="text-sm text-gray-900 leading-snug break-words">
                                    <span className="font-bold mr-1">{item.users[0]}</span>
                                    <span className="text-gray-700">{item.content}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">{item.time}</p>
                            </div>

                            {/* Thumbnail / Arrow */}
                            <div className="absolute right-3 top-3">
                                {item.thumbnail ? (
                                    <div className="w-10 h-14 bg-gray-200 rounded overflow-hidden">
                                        <img src={item.thumbnail} alt="thumb" className="w-full h-full object-cover" />
                                    </div>
                                ) : !item.type.includes('follow') && (
                                    <ChevronRight size={16} className="text-gray-300" />
                                )}
                                
                                {!item.isRead && (
                                    <div className="absolute top-1/2 -right-2 w-2 h-2 bg-red-500 rounded-full"></div>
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