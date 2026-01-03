"use client";
import { Search, MoreHorizontal, FileText, Video, Image as ImageIcon } from "lucide-react";

const posts = [
  {
    id: 1,
    title: "Review quán ăn ngon rẻ Q1",
    hashtags: "#foodreview #saigon",
    thumbnail: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=150&h=100&fit=crop",
    authorName: "Linh Bee",
    authorHandle: "linh_bee_12",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=LinhBee",
    type: "Video",
    views: "502K",
    likes: "200K",
    reports: 0,
    date: "23/11/2025 - 10:30 AM",
    status: "Public",
    statusText: "Công khai"
  },
  {
    id: 2,
    title: "Thử thách nhảy từ cầu xuống...",
    hashtags: "#thuthach #nguyhiem #trend",
    thumbnail: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=150&h=100&fit=crop",
    authorName: "Hùng Vlog",
    authorHandle: "hung_vlog_99",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=HungVlog",
    type: "Video",
    views: "2.1M",
    likes: "150K",
    reports: 542,
    date: "24/11/2025 - 08:15 PM",
    status: "Reported",
    statusText: "Bị báo cáo"
  },
  {
    id: 3,
    title: "Outfit đi cafe cuối tuần xin...",
    hashtags: "#ootd #fashion #style",
    thumbnail: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150&h=100&fit=crop",
    authorName: "Chic Boutique",
    authorHandle: "chic_official_vn",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Chic",
    type: "Ảnh",
    views: "15.2K",
    likes: "1.2K",
    reports: 0,
    date: "24/11/2025 - 09:00 AM",
    status: "Public",
    statusText: "Công khai"
  },
  {
    id: 4,
    title: "Kiếm 500k/ngày chỉ với đi...",
    hashtags: "#kiemtienonline #vieclam",
    thumbnail: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=150&h=100&fit=crop",
    authorName: "MMO Pro",
    authorHandle: "user_8812_scam",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MMO",
    type: "Video",
    views: "205",
    likes: "10",
    reports: 20,
    date: "25/11/2025 - 07:45 AM",
    status: "Hidden",
    statusText: "Đã ẩn"
  },
  {
    id: 5,
    title: "Doraemon tập cuối: Nobita...",
    hashtags: "#anime #cartoon #tuoitho",
    thumbnail: "https://images.unsplash.com/photo-1607604276583-eef5f50cc6c8?w=150&h=100&fit=crop",
    authorName: "Phim Hay 247",
    authorHandle: "phimhay_daily",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=PhimHay",
    type: "Video",
    views: "890K",
    likes: "45K",
    reports: 55,
    date: "22/11/2025 - 02:30 PM",
    status: "Reported",
    statusText: "Bị báo cáo"
  },
  {
    id: 6,
    title: "5 Mẹo học từ vựng tiếng A...",
    hashtags: "#english #learning #tips",
    thumbnail: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=150&h=100&fit=crop",
    authorName: "Ms. Hoa",
    authorHandle: "mshoa_english",
    authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MsHoa",
    type: "Video",
    views: "120K",
    likes: "30K",
    reports: 0,
    date: "23/11/2025 - 08:00 PM",
    status: "Public",
    statusText: "Công khai"
  },
];

export default function PostManagement() {
  const renderStatus = (status, text) => {
    let colorClass = "";
    switch (status) {
      case "Public": colorClass = "text-green-500"; break;
      case "Reported": colorClass = "text-rose-500"; break;
      case "Hidden": colorClass = "text-yellow-500"; break;
      default: colorClass = "text-gray-500";
    }
    return <span className={`text-sm font-medium ${colorClass}`}>{text}</span>;
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Quản lý bài đăng</h1>
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
             <FileText size={24} className="text-gray-600"/>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {["Công khai", "Chờ duyệt", "Bị báo cáo", "Đã ẩn"].map((item) => (
             <button key={item} className="px-4 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
                {item}
             </button>
          ))}
        </div>
        <div className="relative w-full md:w-[320px]">
          <input
            type="text"
            placeholder="Tìm kiếm"
            className="w-full pl-10 pr-4 py-2 bg-gray-200/60 rounded-full text-sm outline-none focus:ring-2 focus:ring-gray-300 transition-all text-gray-800"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-800 w-[30%]">Post Info</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Người đăng</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[10%]">Loại</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Thống kê</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Ngày đăng</th>
                <th className="py-4 px-4 text-right text-sm font-bold text-gray-800 w-[10%]">Trạng thái</th>
                <th className="py-4 px-4 w-[5%]"></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-none">
                  {/* Post Info */}
                  <td className="py-3 px-6">
                    <div className="flex gap-3">
                      <div className="w-24 h-16 rounded-md bg-gray-200 overflow-hidden flex-shrink-0 relative">
                        <img src={post.thumbnail} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="text-sm font-bold text-gray-900 line-clamp-1">{post.title}</span>
                        <span className="text-xs text-blue-500 font-medium line-clamp-1">{post.hashtags}</span>
                      </div>
                    </div>
                  </td>
                  {/* Người đăng */}
                  <td className="py-3 px-4">
                     <div className="flex items-center gap-2">
                        <img src={post.authorAvatar} alt="" className="w-8 h-8 rounded-full bg-gray-200" />
                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-900">{post.authorName}</span>
                            <span className="text-xs text-gray-500">@{post.authorHandle}</span>
                        </div>
                     </div>
                  </td>
                  {/* Loại */}
                  <td className="py-3 px-4">
                     <span className="text-sm text-gray-700">{post.type}</span>
                  </td>
                  {/* Thống kê */}
                  <td className="py-3 px-4">
                     <div className="text-sm text-gray-700 space-y-0.5">
                        <p><span className="font-bold">Views:</span> {post.views}</p>
                        <p><span className="font-bold">Likes:</span> {post.likes}</p>
                        <p><span className="font-bold">Reports:</span> {post.reports}</p>
                     </div>
                  </td>
                  {/* Ngày đăng */}
                  <td className="py-3 px-4">
                     <span className="text-sm text-gray-600">{post.date}</span>
                  </td>
                  {/* Trạng thái */}
                  <td className="py-3 px-4 text-right">
                     {renderStatus(post.status, post.statusText)}
                  </td>
                  {/* Action */}
                  <td className="py-3 px-4 text-center">
                    <button className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}