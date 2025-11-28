import React from 'react';
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="w-full h-16 bg-white border-b border-gray-200 fixed top-0 z-50 flex items-center justify-between px-4">
      <Link href="/" className="text-2xl font-bold text-pink-600">
        TikTok
      </Link>
      <div className="flex gap-3">
        <button className="px-4 py-2 bg-pink-500 text-white font-bold rounded-sm">
           Đăng nhập
        </button>
      </div>
    </nav>
  );
}