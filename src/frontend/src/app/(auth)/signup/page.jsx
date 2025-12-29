// export default function Page() { return <h1>Login</h1> }
"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
    const router = useRouter();

    // 1. Khai báo state để lưu dữ liệu người dùng nhập
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        confirm: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // 2. Hàm xử lý khi người dùng nhập liệu
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
        setError("");
    };

    // 3. Hàm xử lý khi bấm nút Đăng ký
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Kiểm tra mật khẩu nhập lại
        if (formData.password !== formData.confirm) {
            setError("Mật khẩu nhập lại không khớp!");
            setLoading(false);
            return;
        }

        try {
            // Gọi API: Chỉ gửi username và password
            const res = await fetch("http://localhost:5000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: formData.username,
                    password: formData.password,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Đăng ký thành công!");
                router.push("/login");
            } else {
                setError(data.message || "Đăng ký thất bại");
            }
        } catch (err) {
            setError("Lỗi kết nối Server!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-xl mx-auto">
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full border border-gray-300 rounded-2xl px-8 py-10 shadow-sm">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-extrabold text-black">
                            Đăng kí tài khoản TopTop
                        </h1>
                    </div>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        {/* Hiển thị lỗi nếu có */}
                        {error && (
                            <div className="text-red-500 text-sm text-center font-semibold bg-red-50 p-2 rounded">
                                {error}
                            </div>
                        )}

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
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="confirm" className="text-sm text-gray-800">
                                Nhập lại mật khẩu
                            </label>
                            <input
                                id="confirm"
                                type="password"
                                placeholder="Nhập lại mật khẩu"
                                value={formData.confirm}
                                onChange={handleChange}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full text-center text-red-500 font-bold mt-2 hover:underline"
                        >
                            Đăng Ký
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}
