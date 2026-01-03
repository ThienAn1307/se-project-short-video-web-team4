"use client";
import { X, Search, Clock, TrendingUp, Trash2 } from "lucide-react";
import { useSearch } from "../../context/SearchContext";
import { useEffect, useRef } from "react";

export default function SearchDrawer() {
  const { 
    isSearchOpen, 
    closeSearch, 
    searchQuery, 
    setSearchQuery, 
    handleSearch, 
    recentSearches, 
    youMayLike,
    suggestions,
    removeHistory
  } = useSearch();
  
  const inputRef = useRef(null);

  // Auto focus khi mở search
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  return (
    <>
      {/* OVERLAY NỀN TỐI (Chỉ hiện ở mobile để che toàn bộ) */}
      <div 
        className={`
          fixed inset-0 bg-white/80 backdrop-blur-sm z-[60] transition-opacity duration-300 md:hidden
          ${isSearchOpen ? "opacity-100 visible" : "opacity-0 invisible"}
        `}
        onClick={closeSearch}
      ></div>

      {/* DRAWER CHÍNH */}
      <div 
        className={`
          fixed top-0 bg-white z-[70] h-full shadow-lg transition-all duration-300 ease-in-out border-r border-gray-100
          
          /* Mobile: Full màn hình */
          w-full left-0 
          
          /* Tablet/Desktop: Trượt ra từ bên trái, nằm cạnh Sidebar icon */
          md:w-[350px] md:left-[72px]
          
          ${isSearchOpen ? "translate-x-0" : "-translate-x-full md:-translate-x-[120%]"}
        `}
      >
        <div className="flex flex-col h-full">
          
          {/* HEADER CỦA SEARCH DRAWER */}
          <div className="flex items-center gap-3 p-4 border-b border-gray-100">
            <div className="relative flex-1 group">
               <input 
                 ref={inputRef}
                 type="text" 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 onKeyDown={onKeyDown}
                 placeholder="Tìm kiếm" 
                 className="w-full bg-[#F1F1F2] h-10 pl-10 pr-10 rounded-full text-sm outline-none focus:bg-white focus:ring-1 focus:ring-gray-300 transition-all font-medium placeholder-gray-400"
               />
               <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                 <Search size={18} />
               </div>
               
               {/* Nút clear text */}
               {searchQuery && (
                 <button 
                   onClick={() => setSearchQuery('')}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                 >
                   <div className="bg-gray-200 rounded-full p-0.5"><X size={12} /></div>
                 </button>
               )}
            </div>
            
            {/* Nút đóng Search (Hiện rõ ở mobile) */}
            <button onClick={closeSearch} className="text-gray-900 font-medium hover:bg-gray-100 p-2 rounded-full">
              Hủy
            </button>
          </div>

          {/* CONTENT: Gợi ý hoặc Lịch sử */}
          <div className="flex-1 overflow-y-auto p-4">
            
            {/* Case 1: Đang gõ chữ -> Hiện gợi ý từ khóa */}
            {searchQuery ? (
              <div className="space-y-2">
                {suggestions.map((item, index) => (
                  <div 
                    key={index} 
                    onClick={() => handleSearch(item)}
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer text-gray-700"
                  >
                    <Search size={16} className="text-gray-400" />
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            ) : (
              /* Case 2: Chưa gõ -> Hiện lịch sử & Đề xuất */
              <div className="space-y-6">
                
                {/* Lịch sử tìm kiếm */}
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-bold text-gray-900">Lịch sử tìm kiếm</h3>
                      <button className="text-xs text-gray-500 hover:text-red-500">Xóa tất cả</button>
                    </div>
                    <div className="space-y-1">
                      {recentSearches.map((item, index) => (
                        <div key={index} className="flex items-center justify-between group p-2 hover:bg-gray-50 rounded cursor-pointer">
                           <div className="flex items-center gap-2" onClick={() => handleSearch(item)}>
                             <Clock size={16} className="text-gray-400" />
                             <span className="text-sm text-gray-700 truncate max-w-[200px]">{item}</span>
                           </div>
                           <button onClick={(e) => { e.stopPropagation(); removeHistory(item); }} className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100">
                             <X size={14} />
                           </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bạn có thể thích */}
                <div>
                   <h3 className="text-sm font-bold text-gray-900 mb-3">Bạn có thể thích</h3>
                   <div className="space-y-3">
                     {youMayLike.map((item) => (
                       <div key={item.id} onClick={() => handleSearch(item.text)} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1 rounded">
                          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[#FE2C55]">
                             <TrendingUp size={14} />
                          </div>
                          <span className="text-sm text-gray-700 font-medium">{item.text}</span>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}