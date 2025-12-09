// src/frontend/src/services/authService.js

import axiosClient from '@/utils/axiosClient';

export const authService = {
  /**
   * Đăng ký tài khoản
   * @param {Object} userData - Bao gồm { username, email, password }
   */
  register: async (userData) => {
    // Gọi vào: http://localhost:4000/api/auth/register
    const response = await axiosClient.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Đăng nhập
   * @param {Object} credentials - Bao gồm { email, password }
   */
  login: async (credentials) => {
    // Gọi vào: http://localhost:4000/api/auth/login
    const response = await axiosClient.post('/auth/login', credentials);
    
    // Kiểm tra và lưu Token + User Info vào LocalStorage
    if (response.data.accessToken) { 
      localStorage.setItem('accessToken', response.data.accessToken);
      
      // Nếu Backend trả kèm thông tin user thì lưu luôn để hiển thị (Avatar, Name)
      if (response.data.user) {
          localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    
    return response.data;
  },

  /**
   * Đăng xuất
   */
  logout: async () => {
    try {
        // Gọi API: http://localhost:4000/api/auth/logout
        await axiosClient.post('/auth/logout');
    } catch (error) {
        console.error("Lỗi logout từ phía server (có thể bỏ qua):", error);
    } finally {
        // Luôn luôn xóa token ở trình duyệt dù server có lỗi hay không
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
    }
  },

  /**
   * Làm mới Token (Refresh Token)
   */
  refreshToken: async () => {
     try {
         // Gọi API: http://localhost:4000/api/auth/token
         const response = await axiosClient.post('/auth/token');
         
         if (response.data.accessToken) {
             localStorage.setItem('accessToken', response.data.accessToken);
             return response.data.accessToken;
         }
     } catch (error) {
         console.error("Lỗi refresh token:", error);
         // Nếu lỗi refresh (hết hạn hẳn) thì logout luôn
         authService.logout();
     }
     return null;
  },
  
  /**
   * Lấy thông tin User hiện tại từ LocalStorage
   */
  getCurrentUser: () => {
    if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem('user');
        if (userStr) return JSON.parse(userStr);
    }
    return null;
  },

  /**
   * Lấy AccessToken hiện tại
   */
  getAccessToken: () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('accessToken');
    }
    return null;
  }
};