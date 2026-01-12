"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { searchService } from "../services/searchService";
import { useAuth } from "./AuthContext";

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [youMayLike, setYouMayLike] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  // Helper function to get user-specific localStorage key
  const getStorageKey = () => {
    if (user?.id) {
      return `recentSearches_user_${user.id}`;
    }
    return "recentSearches_guest";
  };

  // Load lịch sử từ API khi mount, with fallback to localStorage
  useEffect(() => {
    const loadSearchHistory = async () => {
      const storageKey = getStorageKey();

      // TRƯỜNG HỢP 1: KHÁCH (Chưa đăng nhập)
      if (!user) {
        // Lấy lịch sử từ bộ nhớ trình duyệt (nếu có)
        const savedHistory = localStorage.getItem(storageKey);
        if (savedHistory) {
          try {
            setRecentSearches(JSON.parse(savedHistory));
          } catch (e) {
            console.error("Lỗi đọc localStorage", e);
            setRecentSearches([]);
          }
        }
        return; // Dừng luôn, không gọi API
      }

      // TRƯỜNG HỢP 2: USER (Đã đăng nhập)
      try {
        // Gọi API để lấy lịch sử "chuẩn" từ Database
        const response = await searchService.getSearchHistory(10, 1);
        if (response.success && response.data.history) {
          const historyQueries = response.data.history.map(
            (item) => item.query
          );
          setRecentSearches(historyQueries);

          // Đồng bộ ngược lại vào localStorage để cache (với key riêng của user)
          localStorage.setItem(storageKey, JSON.stringify(historyQueries));
        }
      } catch (error) {
        console.log("API lỗi, dùng tạm localStorage:", error);
        // Nếu API lỗi (mạng lag), dùng tạm localStorage (với key riêng của user)
        const savedHistory = localStorage.getItem(storageKey);
        if (savedHistory) {
          setRecentSearches(JSON.parse(savedHistory));
        }
      }
    };

    loadSearchHistory();
  }, [user]);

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
            type: "trend", // Để hiển thị icon TrendingUp
          }));
          setYouMayLike(trendingItems);
        }
      } catch (error) {
        console.error("Failed to fetch trending suggestions:", error);
        // Fallback nếu lỗi
        setYouMayLike([
          { id: 1, text: "trend biến hình", type: "trend" },
          { id: 2, text: "review phim", type: "normal" },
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
            const userSuggestions = res.data.users.map(
              (u) => u.username || u.display_name
            );
            const videoSuggestions = res.data.videos.map((v) => v.title);

            const merged = [
              ...new Set([...userSuggestions, ...videoSuggestions]),
            ].slice(0, 8);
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
  const handleSearch = async (query) => {
    if (!query.trim()) return;

    // Update local state immediately for better UX
    const newHistory = [
      query,
      ...recentSearches.filter((i) => i !== query),
    ].slice(0, 10);
    setRecentSearches(newHistory);

    // Update localStorage as cache (with user-specific key)
    const storageKey = getStorageKey();
    localStorage.setItem(storageKey, JSON.stringify(newHistory));

    // Note: Backend API will save search history automatically when search is performed
    // through the /api/search endpoint in the search page

    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const removeHistory = async (item) => {
    // Update giao diện ngay lập tức (Optimistic UI)
    const newHistory = recentSearches.filter((i) => i !== item);
    setRecentSearches(newHistory);

    // Update localStorage with user-specific key
    const storageKey = getStorageKey();
    localStorage.setItem(storageKey, JSON.stringify(newHistory));

    // CHỈ GỌI API NẾU LÀ USER (Đã đăng nhập)
    if (user) {
      try {
        await searchService.deleteSearchHistory(item);
      } catch (error) {
        console.error("Failed to delete search history from API:", error);
      }
    }
  };

  const clearAllHistory = async () => {
    // Update giao diện ngay lập tức
    setRecentSearches([]);

    // Remove from localStorage with user-specific key
    const storageKey = getStorageKey();
    localStorage.removeItem(storageKey);

    // CHỈ GỌI API NẾU LÀ USER
    if (user) {
      try {
        await searchService.clearSearchHistory();
      } catch (error) {
        console.error("Failed to clear search history from API:", error);
      }
    }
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
        clearAllHistory,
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
