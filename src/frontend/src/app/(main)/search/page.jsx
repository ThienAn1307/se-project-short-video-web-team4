"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { useAuth } from "../../../context/AuthContext";
import { ArrowLeft, Loader2 } from "lucide-react";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q");
  const router = useRouter();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState("top"); 

  const UserAvatar = () => (
    <div 
        className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-200 overflow-hidden cursor-pointer border border-gray-200 hover:opacity-90 transition-opacity"
        onClick={() => user?.id ? router.push(`/profile/${user.id}`) : router.push('/login')}
    >
       <img 
         src={user?.avatar_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=guest"} 
         alt="Avatar" 
         className="w-full h-full object-cover"
       />
    </div>
  );

  return (
    <div className="w-full bg-white min-h-screen font-sans">
      
      <header className="sticky top-0 bg-white z-20 px-16 md:px-8 py-3 flex justify-between items-center border-b border-gray-200 shadow-sm">
         
         <div className="flex items-center gap-3 flex-1 min-w-0">
            <button 
              onClick={() => router.back()} 
              className="md:hidden p-2 bg-gray-100 hover:bg-gray-200 rounded-full flex-shrink-0 transition-colors text-gray-800"
            >
              <ArrowLeft size={24} />
            </button>

            <h1 className="text-lg md:text-xl font-bold truncate">
               Kết quả cho: <span className="text-gray-500">"{query}"</span>
            </h1>
         </div>

         <div className="flex-shrink-0 ml-4">
            <UserAvatar />
         </div>
      </header>

      <main className="mt-6 px-4 md:px-8 lg:px-10 max-w-7xl mx-auto pb-10">
        
        <div className="flex gap-8 border-b border-gray-200 mb-6 text-sm font-semibold">
           {['top', 'users', 'videos'].map(tab => (
              <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`pb-2 capitalize transition-colors ${
                    activeTab === tab 
                    ? 'border-b-2 border-black text-black' 
                    : 'text-gray-500 hover:text-gray-800'
                 }`}
              >
                 {tab === 'top' ? 'Top' : tab === 'users' ? 'Tài khoản' : 'Video'}
              </button>
           ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
           {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div 
                key={i} 
                className="bg-gray-100 rounded-lg aspect-[3/4] flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                 Kết quả {i}
              </div>
           ))}
        </div>
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen">Đang tải...</div>}>
      <SearchContent />
    </Suspense>
  );
}