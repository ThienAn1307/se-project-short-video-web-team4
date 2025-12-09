// export default function Page() { return <h1>Login</h1> }

import Link from "next/link";

export default function Page() {
    return (
        <div className="w-full max-w-xl mx-auto">
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full border border-gray-300 rounded-2xl px-8 py-10 shadow-sm">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-extrabold text-black">
                            Đăng kí tài khoản TopTop
                        </h1>
                    </div>

                    <form className="space-y-5">
                        <div className="space-y-1">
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

                        <div className="space-y-1">
                            <label htmlFor="confirm" className="text-sm text-gray-800">
                                Nhập lại mật khẩu
                            </label>
                            <input
                                id="confirm"
                                type="password"
                                placeholder="Nhập lại mật khẩu"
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
