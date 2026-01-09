"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Enter username+email, 2: Enter OTP+new password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1 data
  const [formData, setFormData] = useState({
    username: "",
    email: "",
  });

  // Step 2 data
  const [resetData, setResetData] = useState({
    otpCode: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [maskedEmail, setMaskedEmail] = useState("");
  const [countdown, setCountdown] = useState(0);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setError("");
  };

  const handleResetChange = (e) => {
    setResetData({ ...resetData, [e.target.id]: e.target.value });
    setError("");
  };

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Không thể gửi OTP");
      }

      setMaskedEmail(data.data.email);
      setSuccess("Mã OTP đã được gửi đến email của bạn!");
      setStep(2);
      setCountdown(600); // 10 phút countdown

      // Start countdown
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset password with OTP
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate passwords match
    if (resetData.newPassword !== resetData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      setLoading(false);
      return;
    }

    // Validate password length
    if (resetData.newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      setLoading(false);
      return;
    }

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          otpCode: resetData.otpCode,
          newPassword: resetData.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Không thể đặt lại mật khẩu");
      }

      setSuccess("Mật khẩu đã được đặt lại thành công!");

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 540) {
      // Allow resend after 60 seconds
      setError("Vui lòng đợi trước khi gửi lại OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Không thể gửi lại OTP");
      }

      setSuccess("Mã OTP mới đã được gửi!");
      setCountdown(600);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full border border-gray-300 rounded-2xl px-8 py-10 shadow-sm">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold text-black">
              Quên mật khẩu
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              {step === 1
                ? "Nhập username và email để nhận mã OTP"
                : "Nhập mã OTP và mật khẩu mới"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
              {success}
            </div>
          )}

          {step === 1 ? (
            // Step 1: Enter username and email
            <form className="space-y-4" onSubmit={handleSendOTP}>
              <div className="space-y-1">
                <label htmlFor="username" className="text-sm text-gray-800">
                  Tên đăng nhập
                </label>
                <input
                  id="username"
                  type="text"
                  placeholder="Nhập username của bạn"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="email" className="text-sm text-gray-800">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Nhập email đã đăng ký"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-500 text-white font-bold py-2 px-4 rounded-md hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Đang gửi..." : "Gửi mã OTP"}
              </button>
            </form>
          ) : (
            // Step 2: Enter OTP and new password
            <form className="space-y-4" onSubmit={handleResetPassword}>
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Mã OTP đã được gửi đến <strong>{maskedEmail}</strong>
                </p>
                {countdown > 0 && (
                  <p className="text-xs text-blue-600 mt-1">
                    Mã có hiệu lực trong:{" "}
                    <strong>{formatTime(countdown)}</strong>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="otpCode" className="text-sm text-gray-800">
                  Mã OTP
                </label>
                <input
                  id="otpCode"
                  type="text"
                  placeholder="Nhập mã OTP 6 chữ số"
                  value={resetData.otpCode}
                  onChange={handleResetChange}
                  maxLength={6}
                  pattern="\d{6}"
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black tracking-widest text-center text-lg font-bold"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="newPassword" className="text-sm text-gray-800">
                  Mật khẩu mới
                </label>
                <input
                  id="newPassword"
                  type="password"
                  placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                  value={resetData.newPassword}
                  onChange={handleResetChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="confirmPassword"
                  className="text-sm text-gray-800"
                >
                  Xác nhận mật khẩu
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Nhập lại mật khẩu mới"
                  value={resetData.confirmPassword}
                  onChange={handleResetChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-500 text-white font-bold py-2 px-4 rounded-md hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
              </button>

              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading || countdown > 540}
                className="w-full text-blue-600 font-semibold text-sm hover:underline disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Gửi lại mã OTP
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-700">
            <Link
              href="/login"
              className="text-red-500 font-bold hover:underline"
            >
              ← Quay lại đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
