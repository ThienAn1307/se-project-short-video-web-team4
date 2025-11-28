"use client";
import React from 'react';

export default function HomePage() {
  return (
    // Container chính: Full chiều cao, căn giữa, ẩn thanh cuộn
    <div className="w-full h-full flex justify-center bg-black">
      
      {/* Khung chứa Video: Giới hạn chiều rộng giống điện thoại */}
      <div className="w-full max-w-[450px] h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden">
        
        {/* Danh sách Video */}
        {[1, 2, 3, 4, 5].map((id) => (
          <div 
              key={id} 
              // Chiều cao = 100vh trừ đi 64px (chiều cao Navbar) để vừa khít màn hình
              className="w-full h-[calc(100vh-64px)] snap-start relative bg-gray-900 border-b border-gray-800"
          >
              {/* Giả lập Video Content (Giữa màn hình) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-8xl animate-pulse">🎵</span>
                  <h2 className="mt-4 text-2xl font-bold text-gray-500">Video Demo #{id}</h2>
              </div>

              {/* Sidebar tương tác bên phải (Tim, Comment, Share) */}
              <div className="absolute bottom-24 right-2 flex flex-col gap-6 items-center z-20">
                  <div className="flex flex-col items-center gap-1 cursor-pointer">
                    <div className="bg-gray-800 p-3 rounded-full hover:bg-gray-700 transition">❤️</div>
                    <span className="text-xs font-bold">12.5K</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 cursor-pointer">
                    <div className="bg-gray-800 p-3 rounded-full hover:bg-gray-700 transition">💬</div>
                    <span className="text-xs font-bold">589</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 cursor-pointer">
                    <div className="bg-gray-800 p-3 rounded-full hover:bg-gray-700 transition">↪️</div>
                    <span className="text-xs font-bold">Share</span>
                  </div>
              </div>

              {/* Thông tin video bên dưới góc trái */}
              <div className="absolute bottom-6 left-4 right-16 text-white z-20">
                  <h3 className="font-bold text-lg hover:underline cursor-pointer mb-2">@nguoidep_video</h3>
                  <p className="text-sm line-clamp-2 mb-2">
                    Giao diện đã fix lỗi hiển thị rồi nhé! Nhìn xịn hơn chưa? 😎 #tiktokclone #frontend
                  </p>
                  <div className="flex items-center gap-2 text-sm font-bold opacity-80">
                     <span>💿</span>
                     <span className="animate-marquee whitespace-nowrap overflow-hidden">
                        Âm nhạc gốc - Hot Trend TikTok 2025
                     </span>
                  </div>
              </div>
          </div>
        ))}
      </div>
    </div>
  );
}