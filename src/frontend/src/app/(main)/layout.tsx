import React from 'react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-full bg-[#121212] text-white">
      {/* 1. Navbar dính trên cùng */}
      <Navbar />

      <div className="flex flex-1 pt-16 h-full"> {}
        
        {/* 2. Sidebar cố định bên trái (Ẩn trên mobile, hiện trên Desktop) */}
        <aside className="hidden md:block w-[240px] h-full overflow-y-auto border-r border-gray-800 fixed left-0 top-16 bg-[#121212] z-40">
          <Sidebar />
        </aside>

        {/* 3. Nội dung chính */}
        <main className="flex-1 h-full md:ml-[240px] bg-[#121212] flex justify-center">
          {children}
        </main>
      </div>
    </div>
  );
}