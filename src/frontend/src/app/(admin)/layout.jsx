'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Home, Users, AlertTriangle } from 'lucide-react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Trang chủ', path: '/admin/dashboard', icon: Home },
    { name: 'Tài khoản', path: '/admin/users', icon: Users },
    { name: 'Bài đăng báo cáo', path: '/admin/reports', icon: AlertTriangle },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-100">
          <Link href="/" className="flex items-center justify-center w-full xl:w-auto md:w-auto"> 
            
            {/* 1. Logo to (Hiện ở Mobile và PC) */}
            <div className="block md:hidden xl:block">
               <Image src="/images/logo-toptop.svg" alt="Logo" width={150} height={40} className="h-auto object-contain" priority />
            </div>

            {/* 2. Logo nhỏ (Chỉ hiện ở màn hình vừa) */}
            <div className="hidden md:block xl:hidden animate-bounce-slow">
               <Image src="/images/logo-mini.svg" alt="Logo" width={40} height={40} className="h-auto object-contain" priority />
            </div>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 px-3 py-6">
          <div className="mb-6">
            <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Quản lý
            </h3>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.path;
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-red-500 text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent size={20} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-semibold">
              A
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Admin</p>
              <p className="text-xs text-gray-500">admin@example.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}