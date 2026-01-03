"use client";
import { Search, MoreHorizontal, User } from "lucide-react";

// Mock Data giống trong ảnh
const users = [
  {
    id: 1,
    name: "Linh Bee",
    username: "linhbee_99",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=LinhBee",
    email: "linhbee.work@gmail.com",
    followers: "10.5K",
    videos: 120,
    joinDate: "12/01/2023",
    status: "Active",
    statusText: "Đang hoạt động",
  },
  {
    id: 2,
    name: "Tuấn Anh Vlog",
    username: "tuananh_vlog",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TuanAnh",
    email: "tuananh.nguyen@outlook.com",
    followers: "15.4K",
    videos: 82,
    joinDate: "05/03/2024",
    status: "Active",
    statusText: "Đang hoạt động",
  },
  {
    id: 3,
    name: "Shop Giày Giá Rẻ",
    username: "giaygiare_hcm",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ShopGiay",
    email: "contact@shopgiay.vn",
    followers: "1.2K",
    videos: "5,002",
    joinDate: "20/11/2024",
    status: "Locked",
    statusText: "Đã khóa",
    reason: "(Spam)",
  },
  {
    id: 4,
    name: "Hóng Biến 24h",
    username: "hongbien_real",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=HongBien",
    email: "admin@hongbien.net",
    followers: "560K",
    videos: "1,200",
    joinDate: "14/06/2023",
    status: "Warning",
    statusText: "Cảnh báo",
    reason: "(Vi phạm bản quyền)",
  },
  {
    id: 5,
    name: "Mèo Mập Cute",
    username: "meomap_2025",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MeoMap",
    email: "Không có",
    followers: "50",
    videos: 0,
    joinDate: "24/11/2025",
    status: "Active",
    statusText: "Đang hoạt động",
  },
  {
    id: 6,
    name: "user881239",
    username: "user881239",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=User88",
    email: "user881239@yahoo.com",
    followers: "0",
    videos: 0,
    joinDate: "25/11/2025",
    status: "Active",
    statusText: "Đang hoạt động",
  },
  {
    id: 7,
    name: "Cô Ba Miền Tây",
    username: "cobamientay",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CoBa",
    email: "coba.cooking@gmail.com",
    followers: "89.5K",
    videos: 315,
    joinDate: "02/09/2024",
    status: "Active",
    statusText: "Đang hoạt động",
  },
  {
    id: 8,
    name: "Hack Game Free",
    username: "hacker_lord",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Hacker",
    email: "darkweb@protonmail.com",
    followers: "200",
    videos: 15,
    joinDate: "23/11/2025",
    status: "Locked",
    statusText: "Đã khóa",
    reason: "(Lừa đảo)",
  },
];

export default function UserManagement() {
  // Hàm render trạng thái với màu sắc tương ứng
  const renderStatus = (user) => {
    let colorClass = "";
    
    switch (user.status) {
      case "Active":
        colorClass = "text-green-500";
        break;
      case "Locked":
        colorClass = "text-rose-500";
        break;
      case "Warning":
        colorClass = "text-yellow-500";
        break;
      default:
        colorClass = "text-gray-500";
    }

    return (
      <div className={`flex flex-col items-end text-sm font-medium ${colorClass}`}>
        <span>{user.statusText}</span>
        {user.reason && <span className="text-xs opacity-80">{user.reason}</span>}
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Header Title */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Quản lý tài khoản</h1>
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
             <User size={24} className="text-gray-600"/>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        {/* Tabs Filter */}
        <div className="flex gap-2">
          <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Đang hoạt động
          </button>
          <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Đã khóa
          </button>
          <button className="px-4 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cảnh báo
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-[320px]">
          <input
            type="text"
            placeholder="Tìm kiếm"
            className="w-full pl-10 pr-4 py-2 bg-gray-200/60 rounded-full text-sm outline-none focus:ring-2 focus:ring-gray-300 transition-all text-gray-800"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            {/* Table Header */}
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-800 w-[30%]">User Profile</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[25%]">Email</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Chỉ số</th>
                <th className="py-4 px-4 text-left text-sm font-bold text-gray-800 w-[15%]">Ngày tham gia</th>
                <th className="py-4 px-6 text-right text-sm font-bold text-gray-800 w-[15%]">Trạng thái</th>
                <th className="py-4 px-4 w-[5%]"></th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-none">
                  {/* User Profile */}
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">{user.name}</span>
                        <span className="text-xs text-gray-500 font-medium">@{user.username}</span>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-700">{user.email}</span>
                  </td>

                  {/* Chỉ số */}
                  <td className="py-3 px-4">
                    <div className="flex flex-col text-sm">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-gray-800">Followers:</span>
                        <span className="text-gray-600">{user.followers}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-gray-800">Videos:</span>
                        <span className="text-gray-600">{user.videos}</span>
                      </div>
                    </div>
                  </td>

                  {/* Ngày tham gia */}
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-700 font-medium">{user.joinDate}</span>
                  </td>

                  {/* Trạng thái */}
                  <td className="py-3 px-6 text-right">
                    {renderStatus(user)}
                  </td>

                  {/* Menu Action */}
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