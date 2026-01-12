"use client";
import { useState, useEffect, useMemo } from "react";
import { settingsService } from "../../../services/settingsService";
import { authService } from "../../../services/authService";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";

export default function Page() {
  const router = useRouter();
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  // const [activeTab, setActiveTab] = useState("account");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // STATE CHO PROFILE
  const [profileData, setProfileData] = useState({
    full_name: "",
    display_name: "",
    bio: "",
    phone_number: "",
    birth_date: "",
    gender: "other",
    address: "",
    city: "",
    nationality: "",
    website: "",
    email: "",
  });

  // Track initial data để so sánh thay đổi
  const [initialProfileData, setInitialProfileData] = useState(null);

  // Load data từ user context khi user thay đổi
  useEffect(() => {
    if (user) {
      const userData = {
        full_name: user.full_name || "",
        display_name: user.display_name || "",
        bio: user.bio || "",
        phone_number: user.phone_number || "",
        // Format date yyyy-MM-dd cho input type date
        birth_date: user.birth_date ? user.birth_date.split("T")[0] : "",
        gender: user.gender || "other",
        address: user.address || "",
        city: user.city || "",
        nationality: user.nationality || "",
        website: user.website || "",
        email: user.email || "",
      };
      setProfileData(userData);
      setInitialProfileData(userData); // Save initial data
    }
  }, [user]);

  // Load settings khi component mount
  useEffect(() => {
    loadSettings();
  }, []);

  // State cho Password
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});

  // State cho show/hide password
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // State cho Privacy
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);

  // State cho Notifications
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    newFollowers: true,
    mentionsAndTags: true,
  });

  // State cho Blocked Users
  const [blockedUsers, setBlockedUsers] = useState([]);

  // State cho Delete Account Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // State cho Email Verification OTP
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);

  // Load initial data
  useEffect(() => {
    loadSettings();
  }, []);

  // Reload blocked users when activeTab changes to "blocked"
  useEffect(() => {
    if (activeTab === "blocked") {
      const reloadBlockedUsers = async () => {
        try {
          const blockedUsersData = await settingsService.getBlockedUsers();
          setBlockedUsers(
            blockedUsersData.data || blockedUsersData.blockedUsers || []
          );
        } catch (error) {
          console.error("Error reloading blocked users:", error);
        }
      };
      reloadBlockedUsers();
    }
  }, [activeTab]);

  const loadSettings = async () => {
    try {
      const privacySettings = await settingsService.getPrivacySettings();
      setIsPrivateAccount(privacySettings.data.isPrivate);

      // Load notification settings từ API
      const notificationSettings =
        await settingsService.getNotificationSettings();
      setNotifications(notificationSettings.data);

      // Load blocked users từ API
      try {
        const blockedUsersData = await settingsService.getBlockedUsers();
        setBlockedUsers(
          blockedUsersData.data || blockedUsersData.blockedUsers || []
        );
      } catch (error) {
        console.error("Error loading blocked users:", error);
        setBlockedUsers([]);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      // Set default values nếu có lỗi
      setIsPrivateAccount(false);
      setNotifications({
        likes: true,
        comments: true,
        newFollowers: true,
        mentionsAndTags: false,
      });
      setBlockedUsers([]);
    }
  };

  // Validate Password
  const validatePassword = () => {
    const errors = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = "Vui lòng nhập mật khẩu hiện tại";
    }

    if (!passwordData.newPassword) {
      errors.newPassword = "Vui lòng nhập mật khẩu mới";
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = "Mật khẩu phải có ít nhất 6 ký tự";
    } else if (passwordData.newPassword === passwordData.currentPassword) {
      errors.newPassword = "Mật khẩu mới phải khác mật khẩu cũ";
    }

    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "Vui lòng xác nhận mật khẩu mới";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Password Change
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!validatePassword()) {
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await settingsService.updatePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setMessage({
        type: "success",
        text: "Đổi mật khẩu thành công!",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordErrors({});
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Có lỗi xảy ra khi đổi mật khẩu",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Privacy Toggle
  const handlePrivacyToggle = async () => {
    const newValue = !isPrivateAccount;
    setIsPrivateAccount(newValue);

    try {
      await settingsService.updatePrivacySettings({ isPrivate: newValue });

      setMessage({
        type: "success",
        text: `Tài khoản ${
          newValue ? "riêng tư" : "công khai"
        } đã được cập nhật`,
      });
    } catch (error) {
      setIsPrivateAccount(!newValue);
      setMessage({
        type: "error",
        text: "Có lỗi xảy ra khi cập nhật cài đặt riêng tư",
      });
    }
  };

  // Handle Notification Change
  const handleNotificationChange = async (key) => {
    const newNotifications = { ...notifications, [key]: !notifications[key] };
    setNotifications(newNotifications);

    try {
      await settingsService.updateNotificationSettings(newNotifications);
      setMessage({
        type: "success",
        text: "Cập nhật cài đặt thông báo thành công",
      });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      // Revert on error
      setNotifications(notifications);
      setMessage({
        type: "error",
        text: "Có lỗi xảy ra khi cập nhật cài đặt thông báo",
      });
    }
  };

  // Handle Unblock User
  const handleUnblockUser = async (userId) => {
    try {
      await settingsService.unblockUser(userId);

      setBlockedUsers(blockedUsers.filter((user) => user.id !== userId));
      setMessage({
        type: "success",
        text: "Đã bỏ chặn người dùng thành công",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: "Có lỗi xảy ra khi bỏ chặn người dùng",
      });
    }
  };

  // Handle Delete Account
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "XOA TAI KHOAN") {
      setMessage({
        type: "error",
        text: "Vui lòng nhập chính xác 'XOA TAI KHOAN' để xác nhận",
      });
      return;
    }

    setLoading(true);

    try {
      // TODO: Uncomment khi Backend có endpoint DELETE /api/users/account
      // await settingsService.deleteAccount();

      // Mock success
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Logout và chuyển về trang đăng nhập
      await authService.logout();
      logout(); // Also call logout from AuthContext to clear all state
      router.push("/login");
    } catch (error) {
      setMessage({
        type: "error",
        text: "Có lỗi xảy ra khi xóa tài khoản",
      });
      setLoading(false);
    }
  };

  // Check if profile data has changes
  const hasProfileChanges = useMemo(() => {
    if (!initialProfileData) return false;
    return JSON.stringify(profileData) !== JSON.stringify(initialProfileData);
  }, [profileData, initialProfileData]);

  // UPDATE PROFILE
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Support both user.user_id and user.id
      const userId = user?.user_id || user?.id;
      if (!userId) throw new Error("Không tìm thấy ID người dùng");

      // Gọi API cập nhật
      const res = await settingsService.updateProfileDetails(
        userId,
        profileData
      );

      // Extract user data từ response (có thể là res.data hoặc res trực tiếp)
      const updatedUserData = res.data || res;

      // Cập nhật lại Auth Context để UI toàn trang (navbar, sidebar) update theo
      updateUser(updatedUserData);

      // Cập nhật lại initialProfileData với dữ liệu mới
      const newProfileData = {
        full_name: updatedUserData.full_name || "",
        display_name: updatedUserData.display_name || "",
        bio: updatedUserData.bio || "",
        phone_number: updatedUserData.phone_number || "",
        birth_date: updatedUserData.birth_date
          ? updatedUserData.birth_date.split("T")[0]
          : "",
        gender: updatedUserData.gender || "other",
        address: updatedUserData.address || "",
        city: updatedUserData.city || "",
        nationality: updatedUserData.nationality || "",
        website: updatedUserData.website || "",
        email: updatedUserData.email || "",
      };
      setProfileData(newProfileData);
      setInitialProfileData(newProfileData);

      setMessage({
        type: "success",
        text: "Cập nhật hồ sơ thành công!",
      });
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Lỗi khi cập nhật hồ sơ",
      });
    } finally {
      setLoading(false);
    }
  };

  // ==================== EMAIL VERIFICATION HANDLERS ====================

  // Handle Send OTP
  const handleSendOTP = async () => {
    if (!profileData.email) {
      setMessage({ type: "error", text: "Vui lòng nhập email trước" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileData.email)) {
      setMessage({ type: "error", text: "Email không hợp lệ" });
      return;
    }

    setSendingOTP(true);
    try {
      await settingsService.sendEmailVerificationOTP(profileData.email);
      setOtpEmail(profileData.email);
      setShowOTPModal(true);
      setMessage({
        type: "success",
        text: `Mã OTP đã gửi đến ${profileData.email}`,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Lỗi gửi OTP",
      });
    } finally {
      setSendingOTP(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setMessage({ type: "error", text: "Vui lòng nhập mã OTP 6 chữ số" });
      return;
    }

    setVerifyingOTP(true);
    try {
      const result = await settingsService.verifyEmailOTP(otpCode);
      setShowOTPModal(false);
      setOtpCode("");
      setMessage({ type: "success", text: "Xác thực email thành công! ✓" });

      if (user) {
        updateUser({ ...user, email: result.data.email, is_verified: true });
      }
      loadSettings();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Mã OTP không đúng",
      });
    } finally {
      setVerifyingOTP(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Hồ sơ cá nhân" },
    { id: "account", label: "Bảo mật & Mật khẩu" },
    { id: "privacy", label: "Quyền riêng tư" },
    { id: "notifications", label: "Thông báo" },
    { id: "blocked", label: "Danh sách chặn" },
    { id: "danger", label: "Vùng nguy hiểm" },
  ];

  // Nếu user chưa load, hiển thị loading
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Cài đặt</h1>
          <p className="text-gray-600 mt-2">
            Quản lý cài đặt tài khoản và tùy chọn của bạn
          </p>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-800 border border-green-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            <div className="flex items-center">
              <span className="font-medium">{message.text}</span>
              <button
                onClick={() => setMessage({ type: "", text: "" })}
                className="ml-auto text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                    activeTab === tab.id
                      ? "border-black text-black"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="max-w-3xl">
                <h2 className="text-xl font-semibold mb-6">
                  Thông tin chi tiết
                </h2>
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  {/* Grid 2 cột cho các trường ngắn */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Tên hiển thị */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên hiển thị
                      </label>
                      <input
                        type="text"
                        value={profileData.display_name}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            display_name: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>

                    {/* Họ và tên thật */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Họ và tên đầy đủ
                      </label>
                      <input
                        type="text"
                        value={profileData.full_name}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            full_name: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                        placeholder="Nguyễn Văn A"
                      />
                    </div>

                    {/* Email với Email Verification Button */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                        {user?.is_verified && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Đã xác thực
                          </span>
                        )}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={profileData.email}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              email: e.target.value,
                            })
                          }
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-black focus:border-transparent"
                        />
                        {!user?.is_verified && (
                          <button
                            type="button"
                            onClick={handleSendOTP}
                            disabled={sendingOTP || !profileData.email}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition whitespace-nowrap text-sm font-medium"
                          >
                            {sendingOTP ? "Đang gửi..." : "Xác thực Email"}
                          </button>
                        )}
                      </div>
                      {!user?.is_verified && (
                        <p className="mt-1 text-xs text-gray-500">
                          Nhấn "Xác thực Email" để nhận mã OTP xác nhận
                        </p>
                      )}
                    </div>

                    {/* Số điện thoại */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số điện thoại
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone_number}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            phone_number: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                        placeholder="+84..."
                      />
                    </div>

                    {/* Ngày sinh */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày sinh
                      </label>
                      <input
                        type="date"
                        value={profileData.birth_date}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            birth_date: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>

                    {/* Giới tính */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giới tính
                      </label>
                      <select
                        value={profileData.gender}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            gender: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      >
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                        <option value="other">Khác</option>
                      </select>
                    </div>

                    {/* Quốc tịch */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quốc tịch
                      </label>
                      <input
                        type="text"
                        value={profileData.nationality}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            nationality: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                        placeholder="Việt Nam"
                      />
                    </div>

                    {/* Thành phố */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Thành phố/Tỉnh
                      </label>
                      <input
                        type="text"
                        value={profileData.city}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            city: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Địa chỉ (Full width) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Địa chỉ chi tiết
                    </label>
                    <input
                      type="text"
                      value={profileData.address}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          address: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      placeholder="Số nhà, tên đường..."
                    />
                  </div>

                  {/* Website (Full width) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      value={profileData.website}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          website: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      placeholder="https://..."
                    />
                  </div>

                  {/* Bio (Full width) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tiểu sử (Bio)
                    </label>
                    <textarea
                      rows={4}
                      value={profileData.bio}
                      onChange={(e) =>
                        setProfileData({ ...profileData, bio: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                      placeholder="Giới thiệu đôi chút về bản thân..."
                    />
                    <p className="text-xs text-gray-500 mt-1 text-right">
                      {profileData.bio.length}/500 ký tự
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button
                      type="submit"
                      disabled={loading || !hasProfileChanges}
                      className="px-8 py-2.5 bg-black text-white rounded-full hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 transition font-medium"
                    >
                      {loading ? "Đang lưu..." : "Lưu thay đổi"}
                    </button>
                  </div>
                </form>
              </div>
            )}
            {/* Account Settings Tab */}
            {activeTab === "account" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6">Đổi mật khẩu</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label
                      htmlFor="currentPassword"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Mật khẩu hiện tại
                    </label>
                    <div className="relative">
                      <input
                        id="currentPassword"
                        type={showPassword.current ? "text" : "password"}
                        value={passwordData.currentPassword}
                        onChange={(e) => {
                          setPasswordData({
                            ...passwordData,
                            currentPassword: e.target.value,
                          });
                          setPasswordErrors({
                            ...passwordErrors,
                            currentPassword: "",
                          });
                        }}
                        className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                          passwordErrors.currentPassword
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        placeholder="Nhập mật khẩu hiện tại"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword({
                            ...showPassword,
                            current: !showPassword.current,
                          })
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword.current ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordErrors.currentPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordErrors.currentPassword}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="newPassword"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Mật khẩu mới
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        type={showPassword.new ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) => {
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          });
                          setPasswordErrors({
                            ...passwordErrors,
                            newPassword: "",
                          });
                        }}
                        className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                          passwordErrors.newPassword
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword({
                            ...showPassword,
                            new: !showPassword.new,
                          })
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword.new ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordErrors.newPassword}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Xác nhận mật khẩu mới
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showPassword.confirm ? "text" : "password"}
                        value={passwordData.confirmPassword}
                        onChange={(e) => {
                          setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value,
                          });
                          setPasswordErrors({
                            ...passwordErrors,
                            confirmPassword: "",
                          });
                        }}
                        className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                          passwordErrors.confirmPassword
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                        placeholder="Nhập lại mật khẩu mới"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword({
                            ...showPassword,
                            confirm: !showPassword.confirm,
                          })
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword.confirm ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordErrors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
                    >
                      {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === "privacy" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6">
                  Cài đặt quyền riêng tư
                </h2>
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-2">
                        Tài khoản riêng tư
                      </h3>
                      <p className="text-sm text-gray-600">
                        Với tài khoản riêng tư, chỉ những người dùng được bạn
                        phê duyệt mới có thể follow bạn và xem các video của
                        bạn.
                      </p>
                    </div>
                    <button
                      onClick={handlePrivacyToggle}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ml-4 ${
                        isPrivateAccount ? "bg-black" : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          isPrivateAccount ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6">
                  Tùy chọn thông báo
                </h2>
                <div className="space-y-4">
                  {[
                    {
                      key: "likes",
                      label: "Thích",
                      description:
                        "Nhận thông báo khi có người thích video của bạn",
                    },
                    {
                      key: "comments",
                      label: "Bình luận",
                      description:
                        "Nhận thông báo khi có người bình luận video của bạn",
                    },
                    {
                      key: "newFollowers",
                      label: "Follower mới",
                      description: "Nhận thông báo khi có người follow bạn",
                    },
                    {
                      key: "mentionsAndTags",
                      label: "Nhắc đến & Gắn thẻ",
                      description:
                        "Nhận thông báo khi có người nhắc đến hoặc gắn thẻ bạn",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start">
                          <input
                            type="checkbox"
                            id={item.key}
                            checked={notifications[item.key]}
                            onChange={() => handleNotificationChange(item.key)}
                            className="mt-1 h-4 w-4 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                          />
                          <div className="ml-3">
                            <label
                              htmlFor={item.key}
                              className="font-medium text-gray-900 cursor-pointer"
                            >
                              {item.label}
                            </label>
                            <p className="text-sm text-gray-600">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blocked Users Tab */}
            {activeTab === "blocked" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6">
                  Danh sách người dùng bị chặn
                </h2>
                {blockedUsers.length === 0 ? (
                  <div className="text-center py-12 border border-gray-200 rounded-lg">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                      />
                    </svg>
                    <p className="mt-4 text-gray-600">Bạn chưa chặn ai</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {blockedUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={
                              user.avatar_url ||
                              "https://via.placeholder.com/40"
                            }
                            alt={user.username}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-900">
                              {user.username}
                            </p>
                            <p className="text-sm text-gray-500">
                              {user.display_name}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUnblockUser(user.id)}
                          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                        >
                          Bỏ chặn
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Danger Zone Tab */}
            {activeTab === "danger" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6 text-red-600">
                  Vùng nguy hiểm
                </h2>
                <div className="border-2 border-red-300 rounded-lg p-6 bg-red-50">
                  <h3 className="font-medium text-red-900 mb-2">
                    Xóa tài khoản
                  </h3>
                  <p className="text-sm text-red-700 mb-4">
                    Sau khi xóa tài khoản, tất cả dữ liệu của bạn sẽ bị xóa vĩnh
                    viễn và không thể khôi phục. Hãy chắc chắn về quyết định
                    này.
                  </p>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                  >
                    Xóa tài khoản
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-red-600 mb-4">
              Xác nhận xóa tài khoản
            </h3>
            <p className="text-gray-700 mb-4">
              Hành động này không thể hoàn tác. Tất cả video, bình luận, và dữ
              liệu của bạn sẽ bị xóa vĩnh viễn.
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Để xác nhận, vui lòng nhập:{" "}
              <span className="font-bold">XOA TAI KHOAN</span>
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Nhập XOA TAI KHOAN"
            />
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                disabled={loading}
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={loading || deleteConfirmText !== "XOA TAI KHOAN"}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {loading ? "Đang xóa..." : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OTP Verification Modal */}
      {showOTPModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              📧 Xác thực Email
            </h3>
            <p className="text-gray-700 mb-4">
              Mã OTP đã được gửi đến <strong>{otpEmail}</strong>
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Vui lòng nhập mã OTP 6 chữ số để xác thực email của bạn. Mã có
              hiệu lực trong 10 phút.
            </p>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, ""); // Only numbers
                if (value.length <= 6) setOtpCode(value);
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 text-center text-2xl font-mono tracking-widest focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="000000"
              maxLength={6}
              autoFocus
            />
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtpCode("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                disabled={verifyingOTP}
              >
                Hủy
              </button>
              <button
                onClick={handleVerifyOTP}
                disabled={verifyingOTP || otpCode.length !== 6}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {verifyingOTP ? "Đang xác thực..." : "Xác thực"}
              </button>
            </div>
            <button
              onClick={handleSendOTP}
              disabled={sendingOTP}
              className="w-full mt-3 text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400"
            >
              {sendingOTP ? "Đang gửi..." : "Gửi lại mã OTP"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
