import React from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-64 bg-slate-800 text-white">
        {/* Admin Sidebar Components here */}
        <div className="p-4 font-bold text-xl">Admin Panel</div>
        <nav className="mt-5">
           {/* Link tới Dashboard, Users, Reports */}
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}