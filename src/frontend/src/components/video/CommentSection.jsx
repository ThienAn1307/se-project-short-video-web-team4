"use client";
import { useRouter } from "next/navigation";
import { X, Heart, Send, Smile, AtSign } from "lucide-react";

export default function CommentSection({ onClose, isLoggedIn }) {
  const router = useRouter();

  // Mock Data (Giữ nguyên để hiển thị danh sách comment)
  const comments = [
    { user: "danhcadoixinlink", text: "Cho mình xin link giày với sốp ơi", time: "5-12", likes: 5 },
    { user: "cozy_vibes", text: "Mùa này mà có người nắm tay đi dạo thì còn gì bằng nữa 🥺", time: "5-22", likes: 1234 },
    { user: "hate_everything", text: "Nhạc hay quá", time: "5-12", likes: 1254 },
    { user: "checkdaocu", text: "Góc quay đỉnh thật sự!", time: "5-22", likes: 123 },
    { user: "user123", text: "Video chất lượng quá", time: "1h trước", likes: 10 },
    { user: "fan_cung", text: "Idol mãi đỉnh", time: "2h trước", likes: 99 },
  ];

  return (
    <div
      className={`
        /* --- MOBILE STYLE --- */
        fixed bottom-0 left-0 right-0 z-[60] h-[70vh] w-full bg-white rounded-t-2xl shadow-[0_-4px_10px_rgba(0,0,0,0.1)] flex flex-col animate-in slide-in-from-bottom duration-300

        /* --- DESKTOP STYLE --- */
        md:static md:h-full md:w-[350px] md:rounded-none md:shadow-none md:border-l md:border-gray-100
      `}
    >
      {/* === HEADER === */}
      <div className="relative flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
        <h4 className="font-bold text-gray-900 text-base">
            Bình luận ({comments.length})
        </h4>

        {/* Nút đóng */}
        <button onClick={onClose} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
          <X size={20} />
        </button>
      </div>

      {/* === LIST COMMENT === */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-white no-scrollbar">
        {comments.map((cmt, idx) => (
          <div key={idx} className="flex gap-3 items-start group">
             {/* Avatar */}
             <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0 overflow-hidden cursor-pointer">
                <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${idx}`}
                    className="w-full h-full object-cover"
                    alt="avatar"
                />
             </div>

             {/* Nội dung chính */}
             <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 hover:underline cursor-pointer truncate">
                    {cmt.user}
                </p>
                <p className="text-sm text-gray-800 leading-normal mt-0.5 whitespace-pre-wrap">
                    {cmt.text}
                </p>

                {/* Dòng thông tin phụ */}
                <div className="flex items-center gap-4 mt-1 text-[13px] text-gray-400 font-medium">
                    <span>{cmt.time}</span>
                    <button className="hover:underline text-gray-500">Trả lời</button>
                </div>

                {/* Xem thêm câu trả lời (Giả lập) */}
                <div className="flex items-center gap-2 mt-2 cursor-pointer text-gray-500 text-[13px] font-semibold hover:text-gray-700">
                    <div className="w-6 h-[1px] bg-gray-300"></div>
                    <span>Xem câu trả lời</span>
                    <span className="text-[10px]">▼</span>
                </div>
             </div>

             {/* Nút Like Comment */}
             <div className="flex flex-col items-center gap-0.5 pt-1 text-gray-400 cursor-pointer hover:text-red-500">
                <Heart size={18} className="group-hover:text-gray-500" />
                <span className="text-xs">{cmt.likes}</span>
             </div>
          </div>
        ))}
      </div>

      {/* === FOOTER === */}
      <div className="p-3 md:p-4 border-t border-gray-100 bg-white shrink-0 pb-6 md:pb-4">
        
        {isLoggedIn ? (
            // --- TRƯỜNG HỢP 1: USER ĐÃ ĐĂNG NHẬP (Hiện ô nhập) ---
            <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-2.5 relative">
                    <input 
                        type="text" 
                        placeholder="Thêm bình luận..." 
                        className="flex-1 bg-transparent text-sm outline-none placeholder-gray-500 text-gray-900"
                    />
                    <div className="flex items-center gap-2 text-gray-500">
                        <AtSign size={20} className="cursor-pointer hover:text-gray-800" />
                        <Smile size={20} className="cursor-pointer hover:text-gray-800" />
                    </div>
                </div>
                <button className="text-[#FE2C55] p-2 hover:bg-red-50 rounded-full transition-colors">
                    <Send size={20} className="ml-0.5" />
                </button>
            </div>
        ) : (
            // --- TRƯỜNG HỢP 2: KHÁCH (Hiện nút đăng nhập) ---
            <button 
                onClick={() => router.push('/login')}
                className="w-full py-1 bg-[#FE2C55] text-white font-bold rounded-md hover:bg-[#e62a4d] transition-all text-lg"
            >
              Đăng nhập để bình luận
            </button>
        )}
      </div>
    </div>
  );
}