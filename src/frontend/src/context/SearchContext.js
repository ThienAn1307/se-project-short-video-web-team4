"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { searchService } from "../services/searchService";

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  // Lịch sử tìm kiếm vẫn nên lưu local để nhanh, vì backend chưa có API GET history
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]); 
  const [youMayLike, setYouMayLike] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Load lịch sử từ localStorage khi mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("recentSearches");
    if (savedHistory) setRecentSearches(JSON.parse(savedHistory));
  }, []);

  // Fetch Trending Data khi mount
  useEffect(() => {
    const fetchTrendingForSuggestions = async () => {
      try {
        // Lấy 5 video trending để làm gợi ý
        const res = await searchService.getTrending(5);
        if (res.success && Array.isArray(res.data)) {
          // Map tiêu đề video thành item gợi ý
          const trendingItems = res.data.map((video, index) => ({
             id: video._id || video.id || index,
             text: video.title || "Video thịnh hành",
             type: "trend" // Để hiển thị icon TrendingUp
          }));
          setYouMayLike(trendingItems);
        }
      } catch (error) {
        console.error("Failed to fetch trending suggestions:", error);
        // Fallback nếu lỗi
        setYouMayLike([
           { id: 1, text: "trend biến hình", type: "trend" },
           { id: 2, text: "review phim", type: "normal" }
        ]);
      }
    };
    fetchTrendingForSuggestions();
  }, []);

  // Logic gọi API gợi ý (Debounce)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim()) {
        setIsLoading(true);
        try {
          const res = await searchService.search(searchQuery, "all", 1, 5);
          
          if (res.success && res.data) {
            const userSuggestions = res.data.users.map(u => u.username || u.display_name);
            const videoSuggestions = res.data.videos.map(v => v.title);
            
            const merged = [...new Set([...userSuggestions, ...videoSuggestions])].slice(0, 8);
            setSuggestions(merged);
          }
        } catch (error) {
          console.error("Failed to fetch suggestions", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 400); // Debounce 400ms

    return () => clearTimeout(timer);
  }, [searchQuery]);


  // Logic mở search
  const openSearch = () => setIsSearchOpen(true);
  
  // Logic đóng search
  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery(""); // Reset text khi đóng nếu muốn
  };

  // Logic thực hiện search
  const handleSearch = (query) => {
    if (!query.trim()) return;
    
    // Lưu lịch sử vào LocalStorage (Client side UX)
    const newHistory = [query, ...recentSearches.filter(i => i !== query)].slice(0, 10);
    setRecentSearches(newHistory);
    localStorage.setItem("recentSearches", JSON.stringify(newHistory));
    
    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const removeHistory = (item) => {
    const newHistory = recentSearches.filter(i => i !== item);
    setRecentSearches(newHistory);
    localStorage.setItem("recentSearches", JSON.stringify(newHistory));
  };

  const clearAllHistory = () => {
    setRecentSearches([]); 
    localStorage.removeItem("recentSearches"); 
  };

  return (
    <SearchContext.Provider
      value={{
        isSearchOpen,
        openSearch,
        closeSearch,
        searchQuery,
        setSearchQuery,
        handleSearch,
        recentSearches,
        youMayLike,
        suggestions,
        isLoading,
        removeHistory,
        clearAllHistory
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) throw new Error("useSearch must be used within SearchProvider");
  return context;
};