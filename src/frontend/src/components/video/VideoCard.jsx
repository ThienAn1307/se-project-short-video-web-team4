"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Bookmark, Music, Flag, Forward, Play, Volume2, VolumeX } from "lucide-react";
import CommentSection from "./CommentSection";

export default function VideoCard({ data, isCommentOpen, setIsCommentOpen, isGlobalMuted, setIsGlobalMuted }) {
  const router = useRouter();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false); 

  const isVideo = !!data.videoUrl;

  const toggleComment = () => setIsCommentOpen(!isCommentOpen);

  // --- LOGIC XỬ LÝ CLICK THỦ CÔNG ---
  const handleGuestAction = (e) => {
    e.stopPropagation(); // Ngăn không cho click xuyên qua làm Play/Pause video
    router.push('/login');
  };

  const handleVideoPress = () => {
    if (!isVideo || !videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    setIsGlobalMuted(!isGlobalMuted);
  };

  // --- LOGIC NÂNG CAO: INTERSECTION OBSERVER ---
  // Tự động phát khi video lọt vào giữa màn hình (nhìn thấy > 60%)
  // Tự động dừng khi video trượt ra ngoài
  useEffect(() => {
    if (!isVideo || !videoRef.current) return;

    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.6 
    };

    const handleIntersection = (entries) => {
      entries.forEach((entry) => {
        const videoElement = videoRef.current;

        if (entry.isIntersecting) {
          // Video lọt vào khung hình -> Phát
          if (videoElement) {
            videoElement.currentTime = 0;
            const playPromise = videoElement.play();
            if (playPromise !== undefined) {
              playPromise
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            }
          }
        } else {
          // Video trượt ra ngoài -> Dừng ngay
          videoElement?.pause(); 
          setIsPlaying(false);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, options);
    
    // Kiểm tra lần nữa trước khi observe
    if (videoRef.current) {
        observer.observe(videoRef.current);
    }

    // Cleanup khi component unmount
    return () => {
      if (videoRef.current) {
        observer.unobserve(videoRef.current);
      }
    };
  }, [isVideo]);

  return (
    <div className="w-full h-full snap-start flex justify-center items-center bg-white relative border-b border-gray-100">
      
      <div className={`
          flex h-full w-full transition-all duration-300 ease-in-out items-center py-4 relative
          ${isCommentOpen 
             ? "md:justify-between md:px-4 md:max-w-[1100px]" 
             : "justify-center md:pr-0 xl:pr-32"
           } 
      `}>

        {/* --- KHUNG VIDEO --- */}
        <div 
            className={`
                relative h-full bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-100 transition-all duration-300 min-w-0 cursor-pointer group
                
                h-[calc(100vh-24px)] w-auto aspect-[9/16]
                md:w-auto w-full 

                ${isCommentOpen ? "md:max-h-[calc(100vh-40px)]" : "max-h-[calc(100vh-40px)]"}
            `}
            onClick={handleVideoPress}
        >
          {isVideo ? (
            <>
                <video
                    ref={videoRef}
                    src={data.videoUrl}
                    poster={data.imageUrl}
                    className="w-full h-full object-contain"
                    loop
                    muted={isGlobalMuted}
                    playsInline
                />
                
                {/* Icon Play (Chỉ hiện khi Pause) */}
                {!isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
                        <Play size={60} className="text-white/90 fill-white drop-shadow-lg" />
                    </div>
                )}

                {/* Nút Loa */}
                <button 
                    onClick={toggleMute}
                    className="absolute top-8 right-4 z-50 p-2 bg-black/40 backdrop-blur-sm rounded-full text-white hover:bg-black/60 transition-all md:opacity-0 group-hover:md:opacity-100 duration-300"
                >
                    {isGlobalMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
            </>
          ) : (
            <img
                src={data.imageUrl}
                alt="Content"
                className="w-full h-full object-contain opacity-100" 
            />
          )}

          {/* Overlay Info */}
          <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white z-20 pointer-events-none">
              <div className="pointer-events-auto">
                  <h3 className="font-bold text-lg hover:underline cursor-pointer mb-1 shadow-black drop-shadow-md">@{data.username}</h3>
                  <p className="text-sm line-clamp-2 mb-3 drop-shadow-md">{data.caption}</p>
                  <div className="flex items-center gap-2 text-xs font-bold opacity-90">
                      <Music size={14} />
                      <span className="truncate max-w-[200px]">{data.music}</span>
                  </div>
              </div>
          </div>
        </div>

        {/* --- CỘT NÚT TƯƠNG TÁC --- */}
        <div className={`
            flex flex-col gap-4 z-30 transition-all duration-300
            absolute right-2 bottom-20 
            md:static md:justify-end md:h-full md:pb-8 md:ml-6
        `}>
             <div className="relative cursor-pointer group mb-2 transition-transform hover:scale-110">
                <div 
                    onClick={() => router.push(`/@${data.username}`)} // Chuyển hướng sang trang Profile
                    className="w-12 h-12 rounded-full border border-white md:border-gray-200 overflow-hidden cursor-pointer"
                >
                    <img src={data.avatarUrl} className="w-full h-full object-cover" alt="avatar" />
                </div>

                <div 
                    onClick={(e) => {
                        e.stopPropagation(); // Ngăn không cho click lan xuống Avatar (tránh mở Profile nhầm)
                        handleGuestAction(e);
                    }}
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#FE2C55] rounded-full p-0.5 w-5 h-5 flex items-center justify-center text-white text-xs shadow-sm cursor-pointer hover:bg-[#e62a4d]"
                >
                    +
                </div>
            </div>

            {/* Like: Bắt login */}
            <div onClick={handleGuestAction}>
                <ActionButton icon={<Heart size={28} />} count={data.likes} />
            </div>
            
            {/* Comment: Giữ nguyên để MỞ BẢNG COMMENT (Cho xem, chưa bắt login) */}
            <div onClick={toggleComment}>
                <ActionButton icon={<MessageCircle size={28} className={isCommentOpen ? "md:fill-black" : ""} />} count={data.comments} />
            </div>

            {/* Save: Bắt login */}
            <div onClick={handleGuestAction}>
                <ActionButton icon={<Bookmark size={28} />} count={data.saves} />
            </div>


            {/* Share: Bắt login */}
            <div onClick={handleGuestAction}>
                <ActionButton icon={<Forward size={30} />} count={data.shares} />
            </div>

            {/* Report: Bắt login */}
            <div onClick={handleGuestAction}>
                <ActionButton icon={<Flag size={28} />} />
            </div>
            
            {/* Đĩa nhạc (Chỉ quay khi video đang PLAY) */}
             <div className={`
                w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mt-2 border-[5px] border-gray-800 overflow-hidden shadow-lg 
                ${isPlaying && isVideo ? "animate-spin-slow" : ""} 
             `}>
                <img src={data.avatarUrl} className="w-full h-full object-cover rounded-full p-1" />
             </div>
        </div>

        {/* --- BẢNG COMMENT --- */}
        {isCommentOpen && (
           <div className="md:h-[calc(100vh-24px)] md:w-[350px] md:ml-4 md:bg-white md:transition-all">
              <div className="md:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setIsCommentOpen(false)}></div>
              <CommentSection onClose={() => setIsCommentOpen(false)} />
           </div>
        )}

      </div>
    </div>
  );
}

function ActionButton({ icon, count }) {
  const formatNumber = (num) => {
    if (!num) return "";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer group">
      <div className={`
        w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-sm
        bg-black/40 text-white backdrop-blur-sm
        md:bg-gray-200 md:text-black md:hover:bg-gray-300
      `}>
        {icon}
      </div>
      {count && (
        <span className="text-xs font-bold text-white md:text-gray-800 drop-shadow-md md:drop-shadow-none">
          {formatNumber(count)}
        </span>
      )}
    </div>
  );
}