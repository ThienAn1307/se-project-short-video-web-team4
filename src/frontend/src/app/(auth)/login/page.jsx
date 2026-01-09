// export default function Page() { return <h1>Login</h1> }
"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import GoogleLoginButton from "../../../components/GoogleLoginButton";

export default function Page() {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full border border-gray-300 rounded-2xl px-8 py-10 shadow-sm">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold text-black">
              Đăng nhập vào TopTop
            </h1>
          </div>

          {/* Google Login Button */}
          <div className="mb-6">
            <GoogleLoginButton />
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Hoặc</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 text-center text-red-600 font-semibold">
              {error}
            </div>
          )}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label htmlFor="username" className="text-sm text-gray-800">
                Tên đăng nhập
              </label>
              <input
                id="username"
                type="text"
                placeholder="Tên đăng nhập"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="password" className="text-sm text-gray-800">
                Mật khẩu
              </label>
              <input
                id="password"
                type="password"
                placeholder="Mật khẩu"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <div className="flex items-center justify-between text-sm text-gray-700">
              <label className="inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />

                <div
                  className="
                                    relative w-10 h-5 bg-gray-300 rounded-full
                                    transition-colors duration-200
                                        peer-checked:bg-red-400

                                        after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                                        after:w-4 after:h-4 after:bg-white after:rounded-full
                                        after:shadow after:transition-all

                                        peer-checked:after:translate-x-5
                                    "
                ></div>

                <span className="ml-2">Ghi nhớ tôi</span>
              </label>

              <Link href="/forgot-password" className="text-gray-700 underline">
                Quên mật khẩu?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-center text-red-500 font-bold mt-2 hover:underline"
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-700">
            Bạn chưa có tài khoản?{" "}
            <Link
              href="/signup"
              className="text-red-500 font-bold hover:underline"
            >
              Đăng ký
            </Link>
          </p>

          <div className="mt-4 pt-4 border-t border-gray-300">
            <Link
              href="/admin-login"
              className="block w-full text-center text-blue-600 font-semibold hover:text-blue-700 hover:underline transition-colors"
            >
              Đăng nhập với tư cách Admin
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
