import axios from "axios";

// Backend chạy port 5000
const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const adminAxiosClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor để tự động thêm admin token vào header
adminAxiosClient.interceptors.request.use(
  (config) => {
    const adminAccessToken = localStorage.getItem("adminAccessToken");
    if (adminAccessToken) {
      config.headers["Authorization"] = `Bearer ${adminAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor để xử lý lỗi response
adminAxiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Token hết hạn hoặc invalid -> redirect to admin login
      if (error.response.status === 401 || error.response.status === 403) {
        localStorage.removeItem("adminAccessToken");
        localStorage.removeItem("adminRefreshToken");
        localStorage.removeItem("adminUser");
        window.location.href = "/admin-login";
      }
      throw error;
    }
    throw new Error("Lỗi kết nối đến server");
  }
);

export default adminAxiosClient;
