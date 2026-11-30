"use client";
import { API_URL } from "@/lib/config";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Lưu thông tin user
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // Trạng thái đang load user từ storage
  const [clearFollowStatusCallback, setClearFollowStatusCallback] =
    useState(null);
  const router = useRouter();

  useEffect(() => {
    const loadStoredData = () => {
      try {
        const storedToken = localStorage.getItem("accessToken");
        const storedUser = localStorage.getItem("user");

        // KIỂM TRA: Chỉ parse khi storedUser có giá trị và không phải chuỗi "undefined"
        if (storedToken && storedUser && storedUser !== "undefined") {
          const parsedUser = JSON.parse(storedUser);

          // Nếu parse ra null hoặc không có dữ liệu thật thì cũng bỏ qua
          if (parsedUser) {
            setToken(storedToken);
            setUser(parsedUser);
          }
        }
      } catch (error) {
        // Nếu dữ liệu bị hỏng (JSON sai định dạng), xóa sạch để lần sau không lỗi nữa
        console.error("Lỗi đọc dữ liệu từ LocalStorage:", error);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };

    loadStoredData();
  }, []);

  const login = async ({ username, password }) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    // console.log(data);
    if (!res.ok) {
      throw new Error(data.message || "Đăng nhập thất bại");
    }

    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("user", JSON.stringify(data.user));

    setToken(data.accessToken);
    setUser(data.user);
    router.push("/");
  };

  const logout = () => {
    // Get user ID before clearing user data
    const currentUserId = user?.id;

    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    // Clear user-specific search history from localStorage
    if (currentUserId) {
      localStorage.removeItem(`recentSearches_user_${currentUserId}`);
    }

    setToken(null);
    setUser(null);

    // Clear follow status when logout
    if (clearFollowStatusCallback) {
      clearFollowStatusCallback();
    }

    router.push("/"); // Về feed thay vì login
  };

  // Cập nhật thông tin user trong state và localStorage (không cần đăng nhập lại)
  const updateUser = (updatedUserData) => {
    const newUser = { ...user, ...updatedUserData };
    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
  };

  // Register clearFollowStatus callback from FollowContext
  const registerClearFollowStatus = (callback) => {
    setClearFollowStatusCallback(() => callback);
  };

  // Google login helper
  const loginWithGoogle = (userData, accessToken, refreshToken) => {
    localStorage.setItem("accessToken", accessToken);
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(accessToken);
    setUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUser,
        loginWithGoogle,
        setUser,
        setToken,
        isLoggedIn: !!user,
        loading,
        registerClearFollowStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
