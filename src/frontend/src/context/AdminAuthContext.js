"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadStoredData = () => {
      try {
        const storedToken = localStorage.getItem("adminAccessToken");
        const storedAdmin = localStorage.getItem("adminUser");

        if (storedToken && storedAdmin && storedAdmin !== "undefined") {
          const parsedAdmin = JSON.parse(storedAdmin);

          if (parsedAdmin && parsedAdmin.role === "admin") {
            setToken(storedToken);
            setAdmin(parsedAdmin);
          }
        }
      } catch (error) {
        console.error("Lỗi đọc dữ liệu admin từ LocalStorage:", error);
        localStorage.removeItem("adminAccessToken");
        localStorage.removeItem("adminRefreshToken");
        localStorage.removeItem("adminUser");
      } finally {
        setLoading(false);
      }
    };

    loadStoredData();
  }, []);

  const login = async ({ username, password }) => {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const res = await fetch(`${apiUrl}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Đăng nhập thất bại");
    }

    localStorage.setItem("adminAccessToken", data.accessToken);
    localStorage.setItem("adminRefreshToken", data.refreshToken);
    localStorage.setItem("adminUser", JSON.stringify(data.admin));

    setToken(data.accessToken);
    setAdmin(data.admin);

    router.push("/admin/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("adminAccessToken");
    localStorage.removeItem("adminRefreshToken");
    localStorage.removeItem("adminUser");

    setToken(null);
    setAdmin(null);

    router.push("/admin-login");
  };

  const updateAdmin = (updatedAdminData) => {
    const newAdmin = { ...admin, ...updatedAdminData };
    localStorage.setItem("adminUser", JSON.stringify(newAdmin));
    setAdmin(newAdmin);
  };

  // Fetch current admin info to verify token
  const verifyAdmin = async () => {
    if (!token) return false;

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/admin/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Invalid token");
      }

      const data = await res.json();
      updateAdmin(data.data);
      return true;
    } catch (error) {
      console.error("Verify admin error:", error);
      logout();
      return false;
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        login,
        logout,
        updateAdmin,
        verifyAdmin,
        isLoggedIn: !!admin,
        loading,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};
