"use client";
import { useState, useEffect } from "react";
import Link from 'next/link';
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Home,  UserCheck, Upload, User, MoreHorizontal, X, Search, Users, Send, Bell, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/userService";
import { useSearch } from "../../context/SearchContext";

export default function Sidebar({ isOpen, onClose }) { 
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, user, logout } = useAuth();
  const isMessagePage = pathname?.startsWith('/messages');
  const { isSearchOpen, openSearch } = useSearch();

  // Logic hiển thị dạng thu nhỏ (Mini)
  const isMiniSidebar = isMessagePage || isSearchOpen;

  // State cho danh sách following
  const [followingAccounts, setFollowingAccounts] = useState([]);
  const [loadingFollowing, setLoadingFollowing] = useState(false);

  // Fetch danh sách following khi user đăng nhập
  useEffect(() => {
    const fetchFollowing = async () => {
      if (isLoggedIn && user?.id) {
        setLoadingFollowing(true);
        try {
          const data = await userService.getFollowing(user.id, { page: 1, limit: 5 });
          setFollowingAccounts(data.following || []);
        } catch (error) {
          console.error("Error fetching following:", error);
          // Không hiển thị lỗi cho user, chỉ log
          setFollowingAccounts([]);
        } finally {
          setLoadingFollowing(false);
        }
      } else {
        setFollowingAccounts([]);
      }
    };

    // Delay to avoid immediate error on mount
    const timer = setTimeout(fetchFollowing, 500);
    return () => clearTimeout(timer);
  }, [isLoggedIn, user?.id]);
  
  const menuItems = [
    // Các mục cơ bản (Luôn hiện)
    { name: 'Đề xuất', icon: <Home size={20} />, href: '/' },
    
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
    { name: 'Hồ sơ', icon: <User size={20} />, href: isLoggedIn ? `/profile/${user?.id}` : '/login' },
    { name: 'Thêm', icon: <MoreHorizontal size={20} />, href: isLoggedIn ? '/settings' : '/login' },
  ];

  const handleLoginRedirect = () => {
    router.push('/login');
  };

  return (
    <>
      {/* OVERLAY (Mobile) */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden 
          ${isOpen && !isSearchOpen ? "opacity-100 visible" : "opacity-0 invisible"}
        `}
        onClick={onClose}
      ></div>

      {/* SIDEBAR CHÍNH */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-white z-50 border-r border-gray-100 flex flex-col transition-all duration-300 ease-in-out
          w-[280px] md:w-[72px]
          ${isMiniSidebar ? 'xl:w-[72px]' : 'xl:w-[240px]'}
          ${isOpen && !isSearchOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          p-2 md:p-1
          ${isMiniSidebar ? 'xl:p-1' : 'xl:p-2'}
        `}
      >
        {/* HEADER LOGO */}
        <div className={`
            flex items-center mb-2 py-4 
            justify-between md:justify-center
            ${isMiniSidebar ? 'xl:justify-center xl:px-0' : 'xl:justify-between xl:px-3'}
        `}>
        {/* <div className={`
            flex items-center mb-2 py-4 px-3 md:px-0
            ${isMessagePage ? 'justify-center xl:justify-center xl:px-0' : 'justify-between xl:justify-between xl:px-3 md:justify-center'}
        `}> */}
          <Link href="/" className={`flex items-center justify-center ${isMiniSidebar ? 'w-auto' : 'w-full'}`}>
          {/* <Link href="/" className={`flex items-center justify-center w-full ${isMessagePage ? 'xl:w-auto' : 'xl:w-auto md:w-auto'}`}> */}
            
            {/* 1. Logo to (Hiện ở Mobile và PC) */}
            <div className={`
              ${isMiniSidebar ? 'xl:hidden' : 'xl:block'} 
              block md:hidden
            `}>
               <Image src="/images/logo-toptop.svg" alt="Logo" width={150} height={40} className="h-auto object-contain" priority />
            </div>

            {/* 2. Logo nhỏ (Chỉ hiện ở màn hình vừa) */}
            {/* <div className={`hidden md:block animate-bounce-slow ${isMessagePage ? 'xl:block' : 'xl:hidden'}`}> */}
            <div className={`
              ${isMiniSidebar ? 'xl:block' : 'xl:hidden'} 
              hidden md:block
            `}>
               <Image src="/images/logo-mini.svg" alt="Logo" width={40} height={40} className="h-auto object-contain" priority />
            </div>
          </Link>

          {/* Nút đóng (Mobile) */}
          <button onClick={onClose} className="md:hidden p-2 rounded-full hover:bg-gray-100 bg-gray-50">
            <X size={24} />
          </button>
        </div>

        {/* THANH TÌM KIẾM */}
        {/* <div className={`mb-4 px-0 md:px-0 ${isMessagePage ? 'xl:px-0' : 'xl:px-3'}`}> */}
        <div className={`mb-4 ${isMiniSidebar ? 'px-0' : 'px-2'}`}>
          {/* Dạng Full: Hiện Mobile + PC */}
          {/* <div className={`block md:hidden px-3 ${isMessagePage ? 'xl:hidden' : 'xl:block xl:px-0'}`}>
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
          </div> */}
          <div 
             className={`hidden md:hidden ${!isMiniSidebar ? 'xl:block' : ''}`}
             onClick={openSearch} // Trigger
          >
              <div className="relative group cursor-pointer">
                <div className="w-full bg-[#F1F1F2] h-10 pl-3 pr-4 rounded-full flex items-center text-gray-400 group-hover:bg-gray-200 transition-colors">
                   <span className="text-sm">Tìm kiếm</span>
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Search size={20} />
                </div>                
              </div>
          </div>

          {/* Dạng Icon: Chỉ hiện màn hình vừa */}
          {/* <div className={`hidden md:flex justify-center ${isMessagePage ? 'xl:flex' : 'xl:hidden'}`}>
              <button className="w-10 h-10 bg-[#F1F1F2] hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
                <Search size={22} className="text-gray-600" />
              </button>
          </div> */}
          <div className={`
             flex justify-center md:flex 
             ${!isMiniSidebar ? 'xl:hidden' : 'xl:flex'}
          `}>
              <button 
                onClick={openSearch}
                className="w-10 h-10 bg-transparent hover:bg-gray-100 rounded-full flex items-center justify-center transition-colors"
              >
                <Search size={28} className="text-gray-800" />
              </button>
          </div>
        </div>

        {/* MENU ITEMS */}
        {/* <nav className={`flex-1 space-y-2 overflow-y-auto no-scrollbar px-1 flex flex-col ${isMessagePage ? 'xl:px-1' : 'xl:px-2'}`}> */}
        <nav className={`flex-1 space-y-2 overflow-y-auto no-scrollbar flex flex-col ${isMiniSidebar ? 'px-1 items-center' : 'px-2'}`}>
          {menuItems.map((item, index) => {
            // Logic kiểm tra Active
            const isActive = item.href === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.href);

            return (
              // <Link
              //   href={item.href}
              //   key={index}
              //   className={`
              //     flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors
              //     justify-start px-3 py-3 
              //     md:justify-center md:p-3
              //     ${isMessagePage ? 'xl:justify-center xl:p-3' : 'xl:justify-start xl:px-3 xl:py-3'}
              //     ${isActive ? "text-[#FE2C55] font-bold" : "text-gray-900 font-semibold"}
              //   `}
              // >
              <Link
                href={item.href}
                key={index}
                className={`
                  flex items-center gap-3 rounded-lg hover:bg-gray-100 transition-colors
                  justify-start p-3
                  md:justify-center
                  ${isMiniSidebar ? 'xl:justify-center' : 'xl:justify-start xl:w-full'}
                  ${isActive ? "text-[#FE2C55]" : "text-gray-900"}
                `}
                title={item.name} // Tooltip native khi ở dạng icon
              >
                <div>{item.icon}</div>
                {/* Text: Hiện Mobile + PC */}
                {/* <span className={`text-xl leading-none pt-1 block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}> */}
                <span className={`
                  text-lg font-bold leading-none pt-1
                  block md:hidden
                  ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}
                `}>
                  {item.name}
                </span>
              </Link>
            );
          })}

          {/* Nút Logout - giữ từ feature/video-feed */}
          {isLoggedIn && (
            // <button 
            //   onClick={logout} 
            //   className={`
            //     flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors justify-start px-3 py-3 text-gray-900 font-semibold
            //     md:justify-center md:p-3
            //     ${isMessagePage ? 'xl:justify-center xl:p-3' : 'xl:justify-start xl:px-3 xl:py-3'}
            //   `}
            // >
            <button 
              onClick={logout} 
              className={`
                flex items-center gap-3 rounded-lg hover:bg-gray-100 transition-colors justify-start p-3 text-gray-900
                md:justify-center
                ${isMiniSidebar ? 'xl:justify-center' : 'xl:justify-start xl:w-full'}
              `}
            >
              <LogOut size={20} />
              {/* <span className={`text-xl leading-none pt-1 block md:hidden ${isMessagePage ? 'xl:hidden' : 'xl:block'}`}>Đăng xuất</span> */}
              <span className={`text-lg font-bold leading-none pt-1 block md:hidden ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}`}>Đăng xuất</span>
            </button>
          )}
          
          {/* DANH SÁCH FOLLOWING - Như TikTok */}
          {isLoggedIn && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              {/* Tiêu đề "Đang follow" - Ẩn ở tablet */}
              <p className={`text-sm font-semibold text-gray-500 mb-3 px-3 block md:hidden ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}`}>
                Các tài khoản đang follow
              </p>
              
              {/* Loading state */}
              {loadingFollowing ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin w-5 h-5 border-2 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
                </div>
              ) : followingAccounts.length > 0 ? (
                <div className="space-y-1">
                  {followingAccounts.slice(0, 3).map((account) => (
                    <div
                      key={account.user_id}
                      className={`
                        flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors 
                        md:justify-center 
                        ${isMiniSidebar ? 'xl:justify-center' : 'xl:justify-start'}
                      `}
                      onClick={() => router.push(`/profile/${account.user_id}`)}
                    >
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                        <img
                          src={account.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${account.username}`}
                          alt={account.display_name || account.username}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Tên và username - Ẩn ở tablet */}
                      <div className={`hidden overflow-hidden flex-1 ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}`}>
                        <p className="font-semibold text-sm truncate text-gray-900">
                          {account.display_name || account.username}
                        </p>
                        <p className="text-xs text-gray-500 truncate">@{account.username}</p>
                      </div>
                    </div>
                  ))}
                  
                  {/* Nút xem thêm - Hiện khi có nhiều hơn 3 */}
                  {followingAccounts.length > 3 && (
                    <button 
                      onClick={() => router.push('/following')}
                      className={`
                        w-full text-center text-sm text-[#FE2C55] font-semibold py-2 hover:bg-gray-50 rounded-lg transition-colors 
                        block md:hidden 
                        ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}
                      `}
                    >
                      Xem tất cả
                    </button>
                  )}
                </div>
              ) : (
                // Chưa follow ai
                <p className={`text-xs text-gray-400 text-center py-4 block md:hidden ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}`}>
                  Bạn chưa follow ai
                </p>
              )}
            </div>
          )}

          {/* NÚT ĐĂNG NHẬP - Khi chưa đăng nhập */}
          {!isLoggedIn && (
            <div className={`mt-4 w-full border-t border-gray-100 pt-4 px-3 md:px-1 ${isMiniSidebar ? 'xl:px-1' : 'xl:px-2'}`}>          
              <button 
                onClick={() => router.push('/login')}
                className="
                  w-full py-2 bg-[#FE2C55] text-white font-bold rounded-md 
                  hover:bg-[#e62a4d] transition-all text-base shadow-sm 
                  flex justify-center items-center
                "
              >
                {/* Hiện chữ đầy đủ ở Mobile và PC to */}
                <span className={`block md:hidden ${isMiniSidebar ? 'xl:hidden' : 'xl:block'}`}>Đăng nhập</span>
                {/* Hiện chữ tắt ở màn hình Tablet/Laptop nhỏ */}
                <span className={`hidden md:block text-xs ${isMiniSidebar ? 'xl:block' : 'xl:hidden'}`}>Login</span>
              </button>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}