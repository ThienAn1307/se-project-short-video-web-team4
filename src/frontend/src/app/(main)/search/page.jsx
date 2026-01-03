"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import { ArrowLeft } from "lucide-react";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q");
  const router = useRouter();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState("top"); // top, users, videos

  // Header Avatar (Giống mô tả)
  const UserAvatar = () => (
    <div 
        className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden cursor-pointer"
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
    <div className="w-full max-w-[800px] pt-4 px-4">
      {/* Header Mobile: Nút back + Thanh tìm kiếm (Nếu cần) */}
      <div className="md:hidden flex items-center gap-3 mb-4">
         <button onClick={() => router.back()}><ArrowLeft /></button>
         <span className="font-bold text-lg truncate">Kết quả cho: "{query}"</span>
      </div>

      {/* Header PC: Avatar bên trái (User request) */}
      <div className="hidden md:flex items-center justify-between mb-6 border-b pb-2">
         <div className="flex items-center gap-4">
            <UserAvatar />
            <h1 className="text-xl font-bold">Tìm kiếm: <span className="text-gray-500">"{query}"</span></h1>
         </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-gray-200 mb-6 text-sm font-semibold">
         {['top', 'users', 'videos'].map(tab => (
            <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`pb-2 capitalize ${activeTab === tab ? 'border-b-2 border-black text-black' : 'text-gray-500'}`}
            >
               {tab === 'top' ? 'Top' : tab === 'users' ? 'Tài khoản' : 'Video'}
            </button>
         ))}
      </div>

      {/* Content Mock */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         {/* Giả lập kết quả */}
         {[1,2,3,4].map(i => (
            <div key={i} className="bg-gray-100 rounded-lg h-60 flex items-center justify-center text-gray-400">
               Kết quả {i} cho "{query}"
            </div>
         ))}
      </div>
    </div>
  );
}