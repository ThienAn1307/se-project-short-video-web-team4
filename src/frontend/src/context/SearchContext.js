"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { searchService } from "../services/searchService";

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [youMayLike, setYouMayLike] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Load lịch sử từ API khi mount, with fallback to localStorage
  useEffect(() => {
    const loadSearchHistory = async () => {
      try {
        // Try to load from API first
        const response = await searchService.getSearchHistory(10, 1);
        if (response.success && response.data.history) {
          const historyQueries = response.data.history.map(item => item.query);
          setRecentSearches(historyQueries);
          // Update localStorage as cache
          localStorage.setItem("recentSearches", JSON.stringify(historyQueries));
        }
      } catch (error) {
        console.log("Failed to load search history from API, using localStorage fallback:", error);
        // Fallback to localStorage if API fails or user is not logged in
        const savedHistory = localStorage.getItem("recentSearches");
        if (savedHistory) {
          setRecentSearches(JSON.parse(savedHistory));
        }
      }
    };

    loadSearchHistory();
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
  const handleSearch = async (query) => {
    if (!query.trim()) return;

    // Update local state immediately for better UX
    const newHistory = [query, ...recentSearches.filter(i => i !== query)].slice(0, 10);
    setRecentSearches(newHistory);

    // Update localStorage as cache
    localStorage.setItem("recentSearches", JSON.stringify(newHistory));

    // Note: Backend API will save search history automatically when search is performed
    // through the /api/search endpoint in the search page

    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const removeHistory = async (item) => {
    // Update local state immediately for better UX
    const newHistory = recentSearches.filter(i => i !== item);
    setRecentSearches(newHistory);
    localStorage.setItem("recentSearches", JSON.stringify(newHistory));

    // Call API to delete from backend
    try {
      await searchService.deleteSearchHistory(item);
    } catch (error) {
      console.error("Failed to delete search history from API:", error);
      // Keep local changes even if API fails
    }
  };

  const clearAllHistory = async () => {
    // Update local state immediately for better UX
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");

    // Call API to clear from backend
    try {
      await searchService.clearSearchHistory();
    } catch (error) {
      console.error("Failed to clear search history from API:", error);
      // Keep local changes even if API fails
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