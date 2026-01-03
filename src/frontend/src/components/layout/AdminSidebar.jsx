"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  FileText,
  Flag,
  LogOut,
  X,
  Settings
} from "lucide-react";

// Cấu hình menu dựa trên ảnh: Tổng quan hệ thống
const navSections = [
  {
    title: "Quản lý",
    items: [
      { label: "Trang chủ", href: "/admin/dashboard", icon: Home },
      { label: "Tài khoản", href: "/admin/users", icon: Users },
      { label: "Bài đăng", href: "/admin/posts", icon: FileText },
      { label: "Báo cáo", href: "/admin/reports", icon: Flag },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { label: "Cài đặt", href: "/admin/settings", icon: Settings },
    ],
  }
];

export default function AdminSidebar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* OVERLAY (Mobile) */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white z-50 border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
          w-[280px] md:w-[72px] xl:w-[240px]
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          p-4 md:p-2 xl:p-4
        `}
      >
        {/* HEADER LOGO */}
        <div className="flex items-center justify-between mb-8 px-1 md:justify-center xl:justify-start">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 w-full xl:w-auto md:w-auto"
          >
            {/* Logo Full: Hiện ở Mobile và PC màn hình lớn */}
            <div className="block md:hidden xl:block">
              <Image
                src="/images/logo-toptop.svg"
                alt="Top top"
                width={140}
                height={40}
                className="h-auto object-contain"
                priority
              />
            </div>
            
            {/* Logo Mini: Chỉ hiện ở Tablet (md) */}
            <div className="hidden md:flex xl:hidden animate-bounce-slow">
              <Image
                src="/images/logo-mini.svg"
                alt="Top top"
                width={38}
                height={38}
                className="h-auto object-contain"
                priority
              />
            </div>
          </Link>

          {/* Nút đóng (Mobile only) */}
          <button
            onClick={onClose}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 bg-gray-50"
          >
            <X size={22} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-6 overflow-y-auto no-scrollbar">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              {/* Tiêu đề section: Chỉ hiện ở Mobile và PC */}
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2 block md:hidden xl:block">
                {section.title}
              </p>
              
              {section.items.map((item) => {
                const Icon = item.icon;
                // Logic Active: Kiểm tra xem URL hiện tại có khớp với href của item không
                const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    title={item.label} // Tooltip native cho Tablet
                    className={`
                      flex items-center gap-4 rounded-lg transition-colors px-3 py-3
                      justify-start md:justify-center xl:justify-start
                      ${isActive 
                        ? "bg-[#FE2C55]/5 text-[#FE2C55] font-bold" 
                        : "text-gray-600 hover:bg-gray-100 font-medium"}
                    `}
                  >
                    <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                    {/* Label: Ẩn ở Tablet, hiện ở Mobile và PC */}
                    <span className="text-base leading-none pt-0.5 block md:hidden xl:block">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* FOOTER: Đăng xuất */}
        <div className="mt-auto border-t border-gray-100 pt-4">
            <button 
                className="
                    w-full flex items-center gap-4 rounded-lg hover:bg-gray-50 transition-colors px-3 py-3 text-gray-600 font-medium
                    justify-start md:justify-center xl:justify-start
                "
            >
                <LogOut size={22} />
                <span className="text-base leading-none pt-0.5 block md:hidden xl:block">
                    Đăng xuất
                </span>
            </button>
        </div>
      </aside>
    </>
  );
}