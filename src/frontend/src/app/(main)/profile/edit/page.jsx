"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../../../../context/AuthContext";
import { useComments } from "../../../../context/CommentsContext";
import { userService } from "../../../../services/userService";
import { uploadService } from "../../../../services/uploadService";

export default function EditProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { updateUserAvatar } = useComments();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    display_name: "",
    bio: "",
    email: "",
    avatar_url: "",
  });
  const [previewAvatar, setPreviewAvatar] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    // Load current user profile
    const loadProfile = async () => {
      try {
        const response = await userService.getUserProfile(user.id);
        const profile = response.data;
        setFormData({
          username: profile.username || "",
          display_name: profile.display_name || "",
          bio: profile.bio || "",
          email: profile.email || "",
          avatar_url: profile.avatar_url || "",
        });
        setPreviewAvatar(profile.avatar_url || "");
      } catch (error) {
        console.error("Error loading profile:", error);
        setError("Không thể tải thông tin profile");
      }
    };

    loadProfile();
  }, [user, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn file ảnh");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    try {
      setUploading(true);
      setError("");

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewAvatar(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to server
      // console.log("Starting avatar upload...", {
      //   fileName: file.name,
      //   fileSize: file.size,
      //   fileType: file.type
      // });
      
      const response = await uploadService.uploadAvatar(file);
      
      // console.log("Upload response:", response);

      if (response && response.data && response.data.url) {
        setFormData((prev) => ({
          ...prev,
          avatar_url: response.data.url,
        }));
        // console.log("Avatar URL updated:", response.data.url);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      const errorMessage = error.response?.data?.message || error.message || "Không thể tải lên ảnh đại diện";
      setError(errorMessage);
      setPreviewAvatar(formData.avatar_url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Only send fields that have values or have been changed
      const updateData = {};

      if (formData.display_name && formData.display_name.trim() !== "") {
        updateData.display_name = formData.display_name;
      }

      if (formData.bio !== undefined && formData.bio !== null) {
        updateData.bio = formData.bio; // Allow empty bio
      }

      if (formData.avatar_url && formData.avatar_url.trim() !== "") {
        updateData.avatar_url = formData.avatar_url;
      }

      if (formData.email && formData.email.trim() !== "") {
        updateData.email = formData.email;
      }

      const response = await userService.updateProfile(user.id, updateData);

      // Update local storage with new user data
      updateUser(updateData);

      // Đồng bộ avatar trong tất cả comments nếu avatar được cập nhật
      if (updateData.avatar_url) {
        updateUserAvatar(user.username, updateData.avatar_url);
      }

      setSuccess("Cập nhật profile thành công!");

      setTimeout(() => {
        router.push(`/profile/${user.id}`);
      }, 1500);
    } catch (error) {
      console.error("Error updating profile:", error);
      setError(error.response?.data?.message || "Không thể cập nhật profile");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="w-full flex justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">Sửa hồ sơ</h1>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-md p-6 space-y-6"
        >
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-200">
                <img
                  src={
                    previewAvatar ||
                    formData.avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                      user.username
                    )}`
                  }
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg cursor-pointer hover:bg-gray-100 transition-colors border-2 border-gray-200"
              >
                {uploading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Camera size={20} />
                )}
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
            <p className="text-sm text-gray-500">
              Nhấn vào biểu tượng để thay đổi ảnh đại diện
            </p>
          </div>

          {/* Username (Read-only) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tên người dùng
            </label>
            <input
              type="text"
              value={formData.username}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">
              Tên người dùng không thể thay đổi
            </p>
          </div>

          {/* Display Name */}
          <div>
            <label
              htmlFor="display_name"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Tên hiển thị
            </label>
            <input
              id="display_name"
              name="display_name"
              type="text"
              value={formData.display_name}
              onChange={handleChange}
              maxLength={50}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#fe2c55] focus:border-transparent"
              placeholder="Nhập tên hiển thị"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.display_name.length}/50 ký tự
            </p>
          </div>

          {/* Bio */}
          <div>
            <label
              htmlFor="bio"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Tiểu sử
            </label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              maxLength={200}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#fe2c55] focus:border-transparent resize-none"
              placeholder="Viết một chút về bản thân bạn..."
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.bio.length}/200 ký tự
            </p>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#fe2c55] focus:border-transparent"
              placeholder="email@example.com"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-md">
              <p className="text-sm text-green-600">{success}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-md font-semibold hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-[#fe2c55] text-white rounded-md font-semibold hover:bg-[#d62447] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              disabled={loading || uploading}
            >
              {loading && <Loader2 size={20} className="animate-spin" />}
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
