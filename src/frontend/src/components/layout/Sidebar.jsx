"use client";
import Link from 'next/link';
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Home, Compass, UserCheck, Upload, User, MoreHorizontal, X, Search } from "lucide-react";

export default function Sidebar({ isOpen, onClose }) {
  const router = useRouter();

  const menuItems = [
    { name: 'Đề xuất', icon: <Home size={22} />, active: true, href: '/' },
    { name: 'Khám phá', icon: <Compass size={22} />, active: false, href: '/explore' },
    { name: 'Đã theo dõi', icon: <UserCheck size={22} />, active: false, href: '/login' },
    { name: 'Tải lên', icon: <Upload size={22} />, active: false, href: '/login' },
    { name: 'Hồ sơ', icon: <User size={22} />, active: false, href: '/login' },
    { name: 'Thêm', icon: <MoreHorizontal size={22} />, active: false, href: '/login' },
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
          w-[280px] md:w-[72px] xl:w-[240px]
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          p-2 md:p-1 xl:p-2
        `}
      >
        {/* HEADER LOGO */}
        <div className="flex items-center justify-between xl:justify-between md:justify-center mb-2 py-4 px-3 md:px-0 xl:px-3">
          <Link href="/" className="flex items-center justify-center w-full xl:w-auto md:w-auto"> 
            
            {/* 1. Logo to (Hiện ở Mobile và PC) */}
            <div className="block md:hidden xl:block">
               <Image src="/images/logo-toptop.svg" alt="Logo" width={180} height={60} className="h-auto object-contain" priority />
            </div>

            {/* 2. Logo nhỏ (Chỉ hiện ở màn hình vừa) */}
            <div className="hidden md:block xl:hidden animate-bounce-slow">
               <Image src="/images/logo-mini.svg" alt="Logo" width={40} height={40} className="h-auto object-contain" priority />
            </div>
          </Link>

          {/* Nút đóng (Mobile) */}
          <button onClick={onClose} className="md:hidden p-2 rounded-full hover:bg-gray-100 bg-gray-50">
            <X size={24} />
          </button>
        </div>

        {/* THANH TÌM KIẾM */}
        <div className="mb-4 px-0 md:px-0 xl:px-3">
          {/* Dạng Full: Hiện Mobile + PC */}
          <div className="block md:hidden xl:block px-3 xl:px-0">
              <div className="relative group">
                <input 
                  type="text" 
                  placeholder="Tìm kiếm" 
                  className="w-full bg-[#F1F1F2] h-12 pl-11 pr-4 rounded-full text-base outline-none focus:bg-white focus:ring-2 focus:ring-gray-200 transition-all font-medium placeholder-gray-400"
                />
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-gray-600 transition-colors">
                  <Search size={22} />
                </div>                
              </div>
          </div>

          {/* Dạng Icon: Chỉ hiện màn hình vừa */}
          <div className="hidden md:flex xl:hidden justify-center">
              <button className="w-10 h-10 bg-[#F1F1F2] hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
                <Search size={22} className="text-gray-600" />
              </button>
          </div>
        </div>

        {/* MENU ITEMS */}
        <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar px-1 xl:px-2 flex flex-col">
          {menuItems.map((item, index) => (
            <Link
              href={item.href}
              key={index}
              className={`
                flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors
                /* Căn lề: Mobile thẳng hàng, Laptop giữa, PC thẳng hàng */
                justify-start px-3 py-3 md:justify-center md:p-3 xl:justify-start xl:px-3 xl:py-3
                ${item.active ? "text-[#FE2C55] font-bold" : "text-gray-900 font-semibold"}
              `}
            >
              <div>{item.icon}</div>
              {/* Text: Hiện Mobile + PC */}
              <span className="text-xl leading-none pt-1 block md:hidden xl:block">
                {item.name}
              </span>
            </Link>
          ))}
          
          {/* Footer Button */}
          <div className="mt-4 px-3 md:px-1 xl:px-2 w-full">
            <button 
              onClick={handleLoginRedirect}
              className="w-full py-1 bg-[#FE2C55] text-white font-bold rounded-md hover:bg-[#e62a4d] transition-all text-lg shadow-sm flex justify-center items-center">
                <span className="block md:hidden xl:block">Đăng nhập</span>
                <span className="hidden md:block xl:hidden text-sm">Đăn...</span> 
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}