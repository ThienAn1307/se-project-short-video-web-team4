"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Bookmark, Music, Flag, Forward, Play, Volume2, VolumeX, X } from "lucide-react";
import CommentSection from "./CommentSection";

export default function VideoCard({ data, isCommentOpen, setIsCommentOpen, isGlobalMuted, setIsGlobalMuted, isLoggedIn }) {
  const router = useRouter();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false); 
  const [localLikes, setLocalLikes] = useState(data.likes); 
  const [isLiked, setIsLiked] = useState(data.isLiked || false); 
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(data.isFollowing || false);
  const [localShares, setLocalShares] = useState(data.shares);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState(null);

  const isVideo = !!data.videoUrl;

  const toggleComment = () => setIsCommentOpen(!isCommentOpen);

  // --- LOGIC XỬ LÝ TƯƠNG TÁC (USER MODE) ---
  const handleLike = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push('/login'); // Chưa đăng nhập -> Login

    // Đã đăng nhập -> Xử lý Like
    if (isLiked) {
      setLocalLikes(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLocalLikes(prev => prev + 1);
      setIsLiked(true);
    }
    // Ở đây sau này sẽ gọi API: await api.likeVideo(data.id)
  };

  // --- HÀM XỬ LÝ SHARE (ĐƠN GIẢN) ---
  const handleShare = (e) => {
    e.stopPropagation();
    
    if (!isLoggedIn) return router.push('/login');

    // Tăng số lượng share (Giả lập)
    setLocalShares(prev => prev + 1);

    // Copy link video vào clipboard 
    navigator.clipboard.writeText(data.videoUrl || window.location.href);
    
    // 4. Thông báo nhỏ
    alert("Đã sao chép liên kết."); 
  };

  const handleSave = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push('/login');
    setIsSaved(!isSaved);
  };

  const handleFollow = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) return router.push('/login');
    setIsFollowing(!isFollowing); // Toggle follow
  };

  const handleReport = (e) => {
    e.stopPropagation(); // Ngăn click vào video
    if (!isLoggedIn) return router.push('/login');
    
    setIsReportOpen(true);
  };

  const handleSubmitReport = () => {
    if (!selectedReason) return alert("Vui lòng chọn lý do báo cáo.");
    
    // Giả lập gửi API
    console.log(`Report video ${data.id} vì lý do: ${selectedReason}`);
    
    setIsReportOpen(false); // Đóng popup
    setSelectedReason(null); // Reset lý do
    alert("Cảm ơn bạn đã báo cáo. Chúng tôi sẽ xem xét video này.");
  };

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
    const options = { root: null, rootMargin: '0px', threshold: 0.6 };

    const handleIntersection = (entries) => {
      entries.forEach((entry) => {
        const videoElement = videoRef.current;
        if (entry.isIntersecting && !isReportOpen) { // Nếu đang mở report thì không auto play đè
          if (videoElement) {
            videoElement.currentTime = 0;
            const playPromise = videoElement.play();
            if (playPromise !== undefined) {
              playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            }
          }
        } else {
          videoElement?.pause(); 
          setIsPlaying(false);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, options);
    if (videoRef.current) observer.observe(videoRef.current);
    return () => { if (videoRef.current) observer.unobserve(videoRef.current); };
  }, [isVideo, isReportOpen]);

  const reportReasons = [
      "Nội dung phản cảm / Khiêu dâm",
      "Bạo lực hoặc hành vi nguy hiểm",
      "Quấy rối hoặc bắt nạt",
      "Thông tin sai lệch",
      "Spam hoặc lừa đảo",
      "Vi phạm bản quyền"
  ];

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
             {/* Avatar + Follow Button */}
             <div className="relative cursor-pointer group mb-2 transition-transform hover:scale-110">
                <div onClick={() => router.push(`/@${data.username}`)} className="w-12 h-12 rounded-full border border-white md:border-gray-200 overflow-hidden">
                    <img src={data.avatarUrl} className="w-full h-full object-cover" />
                </div>
                {/* Chỉ hiện dấu + nếu chưa Follow */}
                {!isFollowing && (
                    <div onClick={handleFollow} className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#FE2C55] rounded-full p-0.5 w-5 h-5 flex items-center justify-center text-white text-xs shadow-sm cursor-pointer transition-transform hover:scale-110">
                        +
                    </div>
                )}
            </div>

            {/* Like Button */}
            <div onClick={handleLike}>
                <ActionButton 
                    // Nếu đã Like -> Tim màu đỏ, Icon đặc (fill)
                    icon={<Heart size={28} className={isLiked ? "fill-[#FE2C55] text-[#FE2C55]" : ""} />} 
                    count={localLikes} 
                />
            </div>
            
            {/* Comment Button */}
            <div onClick={toggleComment}>
                <ActionButton icon={<MessageCircle size={28} className={isCommentOpen ? "md:fill-black" : ""} />} count={data.comments} />
            </div>

            {/* Save Button */}
            <div onClick={handleSave}>
                <ActionButton 
                    // Nếu đã Save -> Bookmark vàng/đỏ tùy ý
                    icon={<Bookmark size={28} className={isSaved ? "fill-[#eab308] text-[#eab308]" : ""} />} 
                    count={data.saves} 
                />
            </div>

            {/* Share: Bắt login */}
            <div onClick={handleShare}>
                <ActionButton 
                  // Nếu đã Share -> Tăng lượt và báo
                  icon={<Forward size={30} />} 
                  count={localShares} />
            </div>

            {/* Report: Bắt login */}
            <div onClick={handleReport}>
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
              <CommentSection onClose={() => setIsCommentOpen(false)} isLoggedIn={isLoggedIn} />
           </div>
        )}
      </div>

      {/* --- POPUP MODAL REPORT --- */}
      {isReportOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden shadow-2xl relative">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-100">
                    <h3 className="font-bold text-lg text-center w-full">Báo cáo</h3>
                    <button onClick={() => setIsReportOpen(false)} className="absolute right-4 p-1 hover:bg-gray-100 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                {/* Body: Danh sách lý do */}
                <div className="p-2 max-h-[60vh] overflow-y-auto">
                    <p className="text-sm text-gray-500 px-4 py-2">Tại sao bạn báo cáo video này?</p>
                    {reportReasons.map((reason, index) => (
                        <div 
                            key={index}
                            onClick={() => setSelectedReason(reason)}
                            className={`
                                flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 rounded-lg mx-2 my-1 border
                                ${selectedReason === reason ? "border-[#FE2C55] bg-red-50" : "border-transparent"}
                            `}
                        >
                            <span className={`text-sm font-medium ${selectedReason === reason ? "text-[#FE2C55]" : "text-gray-800"}`}>
                                {reason}
                            </span>
                            {selectedReason === reason && (
                                <div className="w-4 h-4 rounded-full bg-[#FE2C55] border-2 border-white shadow-sm"></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Footer: Button */}
                <div className="p-4 border-t border-gray-100">
                    <button 
                        onClick={handleSubmitReport}
                        disabled={!selectedReason}
                        className={`
                            w-full py-3 rounded-full font-bold text-white transition-all
                            ${selectedReason 
                                ? "bg-[#FE2C55] hover:bg-[#e62a4d]" 
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"}
                        `}
                    >
                        Gửi báo cáo
                    </button>
                </div>
            </div>
        </div>
      )}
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