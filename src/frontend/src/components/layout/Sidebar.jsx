"use client";
import Link from 'next/link';
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Home, Compass, UserCheck, Upload, User, MoreHorizontal, X, Search, Users, Send, Bell, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Sidebar({ isOpen, onClose }) { 
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, user, logout } = useAuth();
  const isMessagePage = pathname?.startsWith('/messages');

  // Mock Data: Danh sách người đã follow (Chỉ hiện khi đã đăng nhập)
  const followingAccounts = [
    { id: 1, name: "No money no life", username: "toi_can_tien", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" },
    { id: 2, name: "Nô lệ deadline", username: "deadline_king", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka" },
    { id: 3, name: "Mèo Béo", username: "fat_cat_99", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mittens" },
    { id: 4, name: "Coder Vie", username: "dev_xin_so", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dev" },
    { id: 5, name: "Travel Holic", username: "di_de_tro_ve", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Travel" },
  ];
  
  const menuItems = [
    // Các mục cơ bản (Luôn hiện)
    { name: 'Đề xuất', icon: <Home size={20} />, href: '/' },
    { name: 'Khám phá', icon: <Compass size={20} />, href: '/explore' },
    
    // Mục Follow (User -> link thật, Guest -> login)
    { name: 'Đã theo dõi', icon: <UserCheck size={20} />, href: isLoggedIn ? '/following' : '/login' },

    // Các mục chỉ hiện khi đã đăng nhập
    ...(isLoggedIn ? [
        { name: 'Bạn bè', icon: <Users size={20} />, href: '/friends' },
        { name: 'Tin nhắn', icon: <Send size={20} />, href: '/messages' },
        { name: 'Hoạt động', icon: <Bell size={20} />, href: '/notifications' }
    ] : []),

    // Các mục cơ bản (Luôn hiện)
    { name: 'Tải lên', icon: <Upload size={20} />, href: isLoggedIn ? '/upload' : '/login' },
    { name: 'Hồ sơ', icon: <User size={20} />, href: isLoggedIn ? '/profile' : '/login' },
    { name: 'Thêm', icon: <MoreHorizontal size={20} />, href: isLoggedIn ? '/settings' : '/login' },
  ];

  const handleLoginRedirect = () => {
    router.push('/login');
  };

  return (
    <>
      {/* OVERLAY (Mobile) */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={onClose}
      ></div>

      {/* SIDEBAR CHÍNH */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-white z-50 border-r border-gray-100 flex flex-col transition-all duration-300 ease-in-out
          w-[280px] md:w-[72px]
          ${isMessagePage ? 'xl:w-[72px]' : 'xl:w-[240px]'} 
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          p-2 md:p-1
          ${isMessagePage ? 'xl:p-1' : 'xl:p-2'}
        `}
      >
        {/* HEADER LOGO */}
        <div className={`
            flex items-center mb-2 py-4 px-3 md:px-0 
            ${isMessagePage ? 'justify-center xl:justify-center xl:px-0' : 'justify-between xl:justify-between xl:px-3 md:justify-center'}
        `}>
          <Link href="/" className={`flex items-center justify-center w-full ${isMessagePage ? 'xl:w-auto' : 'xl:w-auto md:w-auto'}`}>
            
            {/* 1. Logo to (Hiện ở Mobile và PC) */}
            <div className={`block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>
               <Image src="/images/logo-toptop.svg" alt="Logo" width={150} height={40} className="h-auto object-contain" priority />
            </div>

            {/* 2. Logo nhỏ (Chỉ hiện ở màn hình vừa) */}
            <div className={`hidden md:block animate-bounce-slow ${isMessagePage ? 'xl:block' : 'xl:hidden'}`}>
               <Image src="/images/logo-mini.svg" alt="Logo" width={40} height={40} className="h-auto object-contain" priority />
            </div>
          </Link>

          {/* Nút đóng (Mobile) */}
          <button onClick={onClose} className="md:hidden p-2 rounded-full hover:bg-gray-100 bg-gray-50">
            <X size={24} />
          </button>
        </div>

        {/* THANH TÌM KIẾM */}
        <div className={`mb-4 px-0 md:px-0 ${isMessagePage ? 'xl:px-0' : 'xl:px-3'}`}>
          {/* Dạng Full: Hiện Mobile + PC */}
          <div className={`block md:hidden px-3 ${isMessagePage ? 'xl:hidden' : 'xl:block xl:px-0'}`}>
              <div className="relative group">
                <input 
                  type="text" 
                  placeholder="Tìm kiếm" 
                  className="w-full bg-[#F1F1F2] h-10 pl-12 pr-4 rounded-full text-base outline-none focus:bg-white focus:ring-2 focus:ring-gray-200 transition-all font-medium placeholder-gray-400"
                />
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-gray-600 transition-colors">
                  <Search size={22} />
                </div>                
              </div>
          </div>

          {/* Dạng Icon: Chỉ hiện màn hình vừa */}
          <div className={`hidden md:flex justify-center ${isMessagePage ? 'xl:flex' : 'xl:hidden'}`}>
              <button className="w-10 h-10 bg-[#F1F1F2] hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
                <Search size={22} className="text-gray-600" />
              </button>
          </div>
        </div>

        {/* MENU ITEMS */}
        <nav className={`flex-1 space-y-2 overflow-y-auto no-scrollbar px-1 flex flex-col ${isMessagePage ? 'xl:px-1' : 'xl:px-2'}`}>
          {menuItems.map((item, index) => {
            // Logic kiểm tra Active
            const isActive = item.href === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.href);

            return (
              <Link
                href={item.href}
                key={index}
                className={`
                  flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors
                  justify-start px-3 py-3 
                  md:justify-center md:p-3
                  ${isMessagePage ? 'xl:justify-center xl:p-3' : 'xl:justify-start xl:px-3 xl:py-3'}
                  ${isActive ? "text-[#FE2C55] font-bold" : "text-gray-900 font-semibold"}
                `}
              >
                <div>{item.icon}</div>
                {/* Text: Hiện Mobile + PC */}
                <span className={`text-xl leading-none pt-1 block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}

          {/* Nút Logout - giữ từ feature/video-feed */}
          {isLoggedIn && (
            <button 
              onClick={logout} 
              className={`
                flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors text-gray-900 font-semibold
                justify-start px-3 py-3 md:justify-center md:p-3
                ${isMessagePage ? 'xl:justify-center xl:p-3' : 'xl:justify-start xl:px-3 xl:py-3'}
              `}
            >
              <LogOut size={20} />
              <span className={`text-xl leading-none pt-1 block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>
                Đăng xuất
              </span>
            </button>
          )}
          
          {/* FOOTER: Hiển thị Avatar thật */}
          {!isLoggedIn ? (
            // TRẠNG THÁI CHƯA ĐĂNG NHẬP
            <div className={`mt-4 px-3 w-full border-t border-gray-100 pt-4 ${isMessagePage ? 'md:px-1 xl:px-1' : 'md:px-1 xl:px-2'}`}>              
              <button 
                onClick={() => router.push('/login')}
                className="
                  w-full py-2 bg-[#FE2C55] text-white font-bold rounded-md 
                  hover:bg-[#e62a4d] transition-all text-base shadow-sm 
                  flex justify-center items-center
                "
              >
                {/* Hiện chữ đầy đủ ở Mobile và PC to */}
                <span className={`block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>Đăng nhập</span>
                {/* Hiện chữ tắt ở màn hình Tablet/Laptop nhỏ */}
                <span className={`hidden md:block text-xs ${isMessagePage ? 'xl:block' : 'xl:hidden'}`}>Login</span>
              </button>
            </div>
          ) : (
            // TRẠNG THÁI ĐÃ ĐĂNG NHẬP
            <div className="mt-4 border-t border-gray-100 pt-4 px-2">
               <div className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md cursor-pointer transition-colors" onClick={() => router.push(`/users/${user?.id}`)}>
                  {/* Hiển thị Avatar từ user context */}
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                     <img 
                         src={user?.avatar_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=Default"} 
                         alt="avatar"
                         className="w-full h-full object-cover"
                     />
                  </div>
                  
                  <div className={`hidden overflow-hidden flex-1 ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>
                      <p className="font-bold text-sm truncate text-gray-900">{user?.display_name || "User"}</p>
                      <p className="text-xs text-gray-500 truncate">@{user?.username}</p>
                  </div>
               </div>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}