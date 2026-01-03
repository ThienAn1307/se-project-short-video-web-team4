"use client";
import { Search, MoreHorizontal, Flag } from "lucide-react";

const reports = [
  {
    id: 1,
    title: "Đánh nhau tại phố đi bộ",
    hashtags: "#foodreview #saigon",
    thumbnail: "https://images.unsplash.com/photo-1550974868-b769668d2f1f?w=150&h=100&fit=crop",
    violatorName: "Hùng Hổ Báo",
    violatorHandle: "hung_bao_qua",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=HungHo",
    reason: "Bạo lực",
    reporter: "user_123",
    otherReporters: 20,
    time: "5 phút trước",
    severity: "High",
    severityText: "Cao"
  },
  {
    id: 2,
    title: "Tặng iPhone 15 Pro Max Fr...",
    hashtags: "#minigame #quatang #apple",
    thumbnail: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=150&h=100&fit=crop",
    violatorName: "Shop Táo \"Xịn\"",
    violatorHandle: "Lừa đảo/Spam",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TaoXin",
    reason: "Lừa đảo/Spam",
    reporter: "minh_an",
    otherReporters: 50,
    time: "10 phút trước",
    severity: "High",
    severityText: "Cao"
  },
  {
    id: 3,
    title: "Full phim Đào, Phở và Pian...",
    hashtags: "#phimhay #vietnam #movie",
    thumbnail: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=150&h=100&fit=crop",
    violatorName: "Yêu Phim Việt",
    violatorHandle: "phim_lau_sub",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=PhimViet",
    reason: "Bản quyền",
    reporter: "cuc_dien_anh",
    otherReporters: 0,
    time: "30 phút trước",
    severity: "Medium",
    severityText: "Trung bình"
  },
  {
    id: 4,
    title: "Trend lắc hông cực cháy...",
    hashtags: "#sexy #dance #trend",
    thumbnail: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=150&h=100&fit=crop",
    violatorName: "Baby Girl",
    violatorHandle: "hung_bao_qua",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Baby",
    reason: "Nội dung 18+",
    reporter: "me_bim_sua",
    otherReporters: 12,
    time: "Vừa xong",
    severity: "High",
    severityText: "Cao"
  },
  {
    id: 5,
    title: "Bóc phốt \"trà xanh\" giật bồ",
    hashtags: "#bocphot #drama #tuesday",
    thumbnail: "https://images.unsplash.com/photo-1563237023-b1e970526dcb?w=150&h=100&fit=crop",
    violatorName: "Anti Queen",
    violatorHandle: "anti_fan_club",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anti",
    reason: "Xúc phạm/Bắt nạt",
    reporter: "nan_nhan_123",
    otherReporters: 0,
    time: "2 giờ trước",
    severity: "High",
    severityText: "Cao"
  },
  {
    id: 6,
    title: "Kèo bóng đá uy tín 1 ăn 10...",
    hashtags: "#cacuoc #betting #money",
    thumbnail: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=150&h=100&fit=crop",
    violatorName: "Vua Cá Cược",
    violatorHandle: "bet_uy_tin",
    violatorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CaCuoc",
    reason: "Cờ bạc/Tệ nạn",
    reporter: "user_clean_bot",
    otherReporters: 0,
    time: "1 giờ trước",
    severity: "High",
    severityText: "Cao"
  },
];

export default function ReportManagement() {
  const renderSeverity = (level, text) => {
      const color = level === "High" ? "text-rose-500" : "text-yellow-500";
      return <span className={`text-sm font-medium ${color}`}>{text}</span>
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Quản lý báo cáo</h1>
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
             <Flag size={24} className="text-gray-600"/>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex gap-2">
            <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Chờ xử lý (125)
            </button>
            <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Đang xem xét
            </button>
            <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Đã giải quyết
            </button>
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
          <table className="w-full min-w-[1100px]">
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-800 w-[25%]">Đối tượng bị báo cáo</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[20%]">Người vi phạm</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Lý do</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[20%]">Người báo cáo</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[10%]">Thời gian</th>
                <th className="py-4 px-4 text-right text-sm font-bold text-gray-800 w-[5%]">Mức độ</th>
                <th className="py-4 px-4 w-[5%]"></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-none">
                  {/* Đối tượng bị báo cáo */}
                  <td className="py-3 px-6">
                    <div className="flex gap-3">
                      <div className="w-20 h-14 rounded-md bg-gray-200 overflow-hidden flex-shrink-0 relative">
                         <img src={report.thumbnail} alt={report.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="text-sm font-bold text-gray-900 line-clamp-1">{report.title}</span>
                        <span className="text-xs text-blue-500 font-medium line-clamp-1">{report.hashtags}</span>
                      </div>
                    </div>
                  </td>
                  {/* Người vi phạm */}
                  <td className="py-3 px-4">
                     <div className="flex items-center gap-2">
                        <img src={report.violatorAvatar} alt="" className="w-8 h-8 rounded-full bg-gray-200" />
                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-900">{report.violatorName}</span>
                            <span className="text-xs text-gray-500">@{report.violatorHandle}</span>
                        </div>
                     </div>
                  </td>
                  {/* Lý do */}
                  <td className="py-3 px-4">
                     <span className="text-sm text-gray-700 font-medium">{report.reason}</span>
                  </td>
                  {/* Người báo cáo */}
                  <td className="py-3 px-4">
                     <div className="text-sm text-gray-700">
                        <span>{report.reporter}</span>
                        {report.otherReporters > 0 && (
                            <span className="text-gray-500 ml-1">+ {report.otherReporters} others</span>
                        )}
                     </div>
                  </td>
                  {/* Thời gian */}
                  <td className="py-3 px-4">
                     <span className="text-sm text-gray-600">{report.time}</span>
                  </td>
                  {/* Mức độ */}
                  <td className="py-3 px-4 text-right">
                     {renderSeverity(report.severity, report.severityText)}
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