// export default function Page() { return <h1>Login</h1> }
import Link from "next/link";

export default function Page() {
    return (
        <div className="w-full max-w-xl mx-auto">
            <div className="flex min-h-screen items-center justify-center">
                {/* Khung của form đăng nhập */}
                <div className="w-full border border-gray-300 rounded-2xl px-8 py-10 shadow-sm"> 
                    <div className="text-center mb-8">
                        {/* Tiêu đề */}
                        <h1 className="text-2xl font-extrabold text-black">
                            Đăng nhập vào TopTop
                        </h1>
                    </div>

                    {/* Google */}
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

                    <form className="space-y-4">
                        <div className="space-y-1">
                            {/* username */}
                            <label htmlFor="username" className="text-sm text-gray-800">
                                Tên đăng nhập
                            </label>
                            <input
                                id="username"
                                type="text"
                                placeholder="Tên đăng nhập"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                            />
                        </div>

                        <div className="space-y-1">
                            {/* password */}
                            <label htmlFor="password" className="text-sm text-gray-800">
                                Mật khẩu
                            </label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Mật khẩu"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black"
                            />
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-700">
                            {/* Toggle Ghi nhớ tôi */}
                            <label className="inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" />

                                {/* Thanh toggle + nút tròn */}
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

                            {/* Link Quên mật khẩu */}
                            <Link href="#" className="text-gray-700 underline">
                                Quên mật khẩu?
                            </Link>
                        </div>

                        {/* Đăng Nhập */}
                        <button
                            type="submit"
                            className="w-full text-center text-red-500 font-bold mt-2 hover:underline"
                        >
                            Đăng nhập
                        </button>
                    </form>

                    {/* Đăng ký */}
                    <p className="mt-6 text-center text-sm text-gray-700">
                        Bạn chưa có tài khoản?{" "}
                        <Link href="/signup" className="text-red-500 font-bold hover:underline">
                            Đăng ký
                        </Link>
                    </p>

                    {/* Đăng Nhập Admin */}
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
