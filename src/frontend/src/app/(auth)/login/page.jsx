// export default function Page() { return <h1>Login</h1> }
"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
    const router = useRouter();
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

    const handleLogin = async (e) => {
        e.preventDefault();
        console.log("1. Đã bấm nút! Đang chuẩn bị gọi API..."); // <--- Kiểm tra nút bấm

        setLoading(true);

        try {
            console.log("2. Đang gửi dữ liệu:", formData); // <--- Kiểm tra dữ liệu nhập

            // Gọi API Login
            const res = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            console.log("3. API đã phản hồi. Status:", res.status); // <--- Kiểm tra Backend trả lời

            const data = await res.json();
            console.log("4. Dữ liệu nhận được:", data);

            if (res.ok) {
                localStorage.setItem("accessToken", data.accessToken);
                localStorage.setItem("refreshToken", data.refreshToken);
                alert("✅ Đăng nhập thành công!");
                router.push("/");
            } else {
                setError(data.message || "Đăng nhập thất bại");
                console.log("❌ Lỗi logic:", data.message);
            }
        } catch (err) {
            setError("Lỗi kết nối Server (Backend chưa bật?)");
            console.error("☠️ Lỗi mạng/Code:", err); // <--- Lỗi chết người nằm ở đây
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

                    <button
                        type="button"
                        className="w-full mb-6 flex items-center justify-center gap-3 rounded-full border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                    >
                        <img
                            src="https://www.google.com/favicon.ico"
                            alt="Google"
                            className="h-5 w-5"
                        />
                        <span>Tiếp tục với Google</span>
                    </button>

                    <form className="space-y-4" onSubmit={handleLogin}>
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

                            <Link href="#" className="text-gray-700 underline">
                                Quên mật khẩu?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="w-full text-center text-red-500 font-bold mt-2 hover:underline"
                        >
                            Đăng nhập
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-700">
                        Bạn chưa có tài khoản?{" "}
                        <Link href="/signup" className="text-red-500 font-bold hover:underline">
                            Đăng ký
                        </Link>
                    </p>

                    <button
                        type="submit"
                        className="w-full text-center text-red-500 font-bold mt-2 hover:underline"
                    >
                        Đăng nhập với tư cách Admin
                    </button>
                </div>
            </div>
        </div>
    );
}
