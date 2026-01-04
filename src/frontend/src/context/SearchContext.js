"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState(["mèo cute", "nhạc remix", "hướng dẫn code"]); // Mock data
  const [suggestions, setSuggestions] = useState([]); // Mock data khi gõ
  const router = useRouter();

  const youMayLike = [
    { id: 1, text: "trend biến hình", type: "trend" },
    { id: 2, text: "review phim", type: "normal" },
    { id: 3, text: "cách tán crush", type: "normal" },
  ];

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
    
    // Lưu vào history (Logic đơn giản, sau này nối API)
    setRecentSearches(prev => [query, ...prev.filter(i => i !== query)].slice(0, 10));
    
    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  // Logic gợi ý khi gõ (Mock)
  useEffect(() => {
    if (searchQuery) {
      // Giả lập API call search suggestion
      setSuggestions([
        `${searchQuery} là gì`,
        `${searchQuery} mới nhất`,
        `trend ${searchQuery}`
      ]);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery]);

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
        // Hàm xóa history (tùy chọn)
        removeHistory: (item) => setRecentSearches(prev => prev.filter(i => i !== item))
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