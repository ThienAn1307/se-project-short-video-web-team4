"use client";
import { useState } from "react";
import Sidebar from "../../components/layout/Sidebar";       
import MobileHeader from "../../components/layout/MobileHeader";
import { usePathname } from "next/navigation"; 
import SearchDrawer from "../../components/layout/SearchDrawer";
import { SearchProvider, useSearch } from "../../context/SearchContext";

function LayoutContent({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { isSearchOpen } = useSearch(); // Lấy state search

  const isMessagePage = pathname?.startsWith('/messages');
  
  // Logic margin: Nếu SearchOpen -> Sidebar thu nhỏ -> Margin giống tablet (72px)
  const isMiniLayout = isMessagePage || isSearchOpen;

  return (
    <div className="flex min-h-screen bg-white text-black font-sans overflow-hidden">
      
      <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />
      
      {/* Sidebar nhận props điều khiển */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Search Drawer nằm ngang hàng Sidebar */}
      <SearchDrawer />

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
          
          transition-all duration-300 ease-in-out
          md:ml-[72px] 
          ${isMiniLayout ? 'xl:ml-[72px]' : 'xl:ml-[240px]'}
        `}
      >
        {children}
      </main>
    </div>
  );
}

export default function MainLayout({ children }) {
  return (
    <SearchProvider>
       <LayoutContent>{children}</LayoutContent>
    </SearchProvider>
  );
}