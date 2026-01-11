"use client";
import { useState } from "react";
import { AdminAuthProvider } from "../../context/AdminAuthContext";
import AdminSidebar from "../../components/layout/AdminSidebar"; // Nhớ trỏ đúng đường dẫn
import MobileHeader from "../../components/layout/MobileHeader";

export default function AdminLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AdminAuthProvider>
      <div className="flex min-h-screen bg-[#F8F8F8] text-black font-sans overflow-hidden">
        {/* Header Mobile: Chỉ hiện ở màn hình nhỏ */}
        <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />

        {/* Admin Sidebar */}
        <AdminSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content */}
        <main
          className={`
            flex-1 
            w-full 
            h-[100vh] 
            overflow-y-auto 
            bg-[#F8F8F8] 
            flex flex-col 
            
            /* Logic margin để né Sidebar */
            md:ml-[72px]  /* Tablet: Né sidebar thu nhỏ (72px) */
            xl:ml-[240px] /* PC: Né sidebar đầy đủ (240px) */
            
            /* Padding cho nội dung bên trong */
            p-4 md:p-6 xl:p-8
            pt-16 md:pt-6 /* Mobile cần padding-top để né nút Menu */
          `}
        >
          {children}
        </main>
      </div>
    </AdminAuthProvider>
  );
}
