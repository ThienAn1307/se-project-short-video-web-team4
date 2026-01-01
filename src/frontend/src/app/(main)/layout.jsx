"use client";
import { useState } from "react";
import Sidebar from "../../components/layout/Sidebar";       
import MobileHeader from "../../components/layout/MobileHeader";
import { usePathname } from "next/navigation"; 

export default function MainLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const isMessagePage = pathname?.startsWith('/messages');

  // Ở đây chỉ dùng thẻ div bao ngoài, KHÔNG DÙNG html hay body
  return (
    <div className="flex min-h-screen bg-white text-black font-sans overflow-hidden">
      
      {/* Header Mobile */}
      <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />
      
      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Main Content */}
      <main 
        className={`
          flex-1 
          w-full 
          h-[100vh] 
          overflow-y-scroll 
          snap-y snap-mandatory 
          no-scrollbar 
          bg-white
          flex flex-col items-center
          md:ml-[72px] 
          ${isMessagePage ? 'xl:ml-[72px]' : 'xl:ml-[240px]'}
        `}
      >
        {children}
      </main>
    </div>
  );
}