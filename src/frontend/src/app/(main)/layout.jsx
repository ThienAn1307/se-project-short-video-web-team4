"use client";
import { useState } from "react";
import Sidebar from "../../components/layout/Sidebar";       
import MobileHeader from "../../components/layout/MobileHeader";
import { usePathname } from "next/navigation"; 
import SearchDrawer from "../../components/layout/SearchDrawer";
import ActivityDrawer from "../../components/layout/ActivityDrawer";
import { SearchProvider, useSearch } from "../../context/SearchContext";
import { NotificationProvider, useNotification } from "../../context/NotificationContext";
import { MessageProvider } from "../../context/MessageContext";

function LayoutContent({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  const { isSearchOpen, closeSearch } = useSearch(); 
  const { isNotificationOpen, closeNotification } = useNotification();

  const isMessagePage = pathname?.startsWith('/messages');
  
  // Logic margin: Thu nhỏ khi ở trang Message HOẶC mở Search HOẶC mở Notification
  const isMiniLayout = isMessagePage || isSearchOpen || isNotificationOpen;

  // Hàm đóng tất cả drawer khi nhấn vào Main content
  const handleMainClick = () => {
    if (isSearchOpen) closeSearch();
    if (isNotificationOpen) closeNotification();
  };

  return (
    <div className="flex min-h-screen bg-white text-black font-sans overflow-hidden">
      
      <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />
      
      {/* Sidebar nhận props điều khiển */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      <SearchDrawer />
      <ActivityDrawer />

      {/* Main Content */}
      <main 
        onClick={handleMainClick}
        className={`
          flex-1 
          w-full 
          h-[100vh] 
          overflow-y-scroll 
          scroll-smooth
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
      <NotificationProvider> 
        <MessageProvider>
          <LayoutContent>{children}</LayoutContent>
        </MessageProvider>
      </NotificationProvider>
    </SearchProvider>
  );
}