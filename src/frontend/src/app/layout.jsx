import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Top top",
  description: "Dự án chia sẻ video ngắn",
};

export default function RootLayout({ children }) { 
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}