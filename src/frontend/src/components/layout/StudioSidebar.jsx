"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileText,
  BarChart3,
  MessageSquare,
  Lightbulb,
  Music2,
  MessageCircle,
  X
} from "lucide-react";

const navSections = [
  {
    title: "Quản lý",
    items: [
      { label: "Trang chủ", href: "/dashboard", icon: Home },
      { label: "Bài đăng", href: "/posts", icon: FileText },
      { label: "Phân tích", href: "/analytics", icon: BarChart3 },
      { label: "Bình luận", href: "/comments", icon: MessageSquare },
    ],
  },
  {
    title: "Công cụ",
    items: [
      { label: "Cảm hứng", href: "/inspiration", icon: Lightbulb },
      { label: "Âm nhạc", href: "/sounds", icon: Music2 },
    ],
  },
  {
    title: "Khác",
    items: [{ label: "Phản hồi", href: "/feedback", icon: MessageCircle }],
  },
];

export default function UploadSidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const router = useRouter();

  const isUploadPage = pathname?.startsWith("/upload");

  const handleUploadClick = () => {
    router.push("/upload");
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed top-0 left-0 h-full bg-white z-50 border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
          w-[280px] md:w-[78px] xl:w-[240px]
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          p-4 md:p-3 xl:p-4
        `}
      >
        <div className="flex items-center justify-between mb-6 px-1">
          <Link
            href="/"
            className="flex items-center gap-3 w-full xl:w-auto md:w-auto justify-start md:justify-center xl:justify-start"
          >
            <div className="block md:hidden xl:block">
              <Image
                src="/images/logo-toptop.svg"
                alt="Top top"
                width={150}
                height={40}
                className="h-auto object-contain"
                priority
              />
            </div>
            <div className="hidden md:flex xl:hidden">
              <Image
                src="/images/logo-mini.svg"
                alt="Top top"
                width={38}
                height={38}
                className="h-auto object-contain"
                priority
              />
            </div>
          </Link>

          <button
            onClick={onClose}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 bg-gray-50"
          >
            <X size={22} />
          </button>
        </div>

        <button
          onClick={handleUploadClick}
          className={`flex items-center justify-center gap-2 w-full text-white font-semibold rounded-md py-3 shadow-sm transition-all text-base ${isUploadPage ? "bg-[#fda8b8]" : "bg-[#FE2C55]"}`}
        >
          <span className="hidden md:block xl:hidden text-2xl leading-none">+</span>
          <span className="block md:hidden xl:block">+ Tải lên</span>
        </button>

        <nav className="mt-8 space-y-6 flex-1 overflow-y-auto no-scrollbar">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-2">
              <p className="text-sm font-semibold text-gray-500 px-1 block md:hidden xl:block">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;

                // Kiểm tra Active
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`
                      flex items-center gap-4 rounded-lg hover:bg-gray-100 transition-colors px-3 py-3 md:justify-center xl:justify-start
                      ${isActive ? "text-[#FE2C55] font-bold" : "text-gray-900 font-semibold"}
                    `}
                  >
                    <Icon size={20} />
                    <span className="text-lg leading-none pt-1 block md:hidden xl:block">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
