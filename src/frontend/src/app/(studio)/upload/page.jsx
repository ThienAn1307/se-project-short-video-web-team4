"use client";
import { useEffect, useRef } from "react";
import {
  UploadCloud,
  HardDrive,
  FileVideo,
  MonitorSmartphone,
  Film,
} from "lucide-react";

const guideItems = [
  {
    title: "Dung lượng và thời gian",
    description: "Dung lượng tối đa: 30GB, Thời gian video: 60 phút.",
    icon: HardDrive,
  },
  {
    title: "Định dạng tập tin",
    description: 'Đề xuất: "mp4". Có hỗ trợ các định dạng khác.',
    icon: Film,
  },
  {
    title: "Độ phân giải video",
    description: "Độ phân giải khuyến nghị: 1080p, 1440p, 4K.",
    icon: FileVideo,
  },
  {
    title: "Tỷ lệ khung hình",
    description: "Đề xuất: 16:9 cho chế độ ngang, 9:16 cho chế độ dọc.",
    icon: MonitorSmartphone,
  },
];

export default function Page() {
  const fileInputRef = useRef(null);

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    const openFromSidebar = () => handlePickFile();
    window.addEventListener("open-upload-picker", openFromSidebar);
    return () => window.removeEventListener("open-upload-picker", openFromSidebar);
  }, []);

  return (

    <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
      
      {/* Header Profile */}
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
         <a href="/profile" className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
                <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=uploadUser"
                    alt="Hồ sơ"
                    className="w-full h-full object-cover"
                />
            </div>
        </a>
      </header>

      {/* --- MAIN CONTENT CARD --- */}
      <main className="mt-8 px-6 lg:px-10 max-w-7xl mx-auto pb-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[600px] flex flex-col p-8">
          <div className="border-2 border-dashed border-[#a4c7ff] rounded-2xl bg-white shadow-[0_10px_40px_-24px_rgba(0,0,0,0.3)]">
            <div className="flex flex-col items-center justify-center text-center py-16 px-6 gap-5 min-h-[360px]">
              <div className="w-16 h-16 rounded-2xl border border-gray-200 flex items-center justify-center text-gray-700">
                <UploadCloud size={34} />
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Chọn ảnh/video để tải lên
                </h1>
              </div>
              <button
                onClick={handlePickFile}
                className="mt-2 px-6 py-3 bg-[#FE2C55] hover:bg-[#FE2C55] text-white font-semibold rounded-md transition-all shadow-sm"
              >
                Chọn ảnh/video
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                accept="image/*,video/*"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {guideItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="mt-1 text-gray-900">
                    <Icon size={30} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
