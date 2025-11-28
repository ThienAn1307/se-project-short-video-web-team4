import React from 'react';
import Link from 'next/link';

export default function Sidebar() {
  return (
    <div className="w-[240px] h-full pt-20 pl-2 pr-2 border-r">
      <Link href="/" className="block p-3 font-bold text-pink-600">
        🏠 Dành cho bạn
      </Link>
      <Link href="/following" className="block p-3 font-semibold">
        👥 Đang Follow
      </Link>
    </div>
  );
}