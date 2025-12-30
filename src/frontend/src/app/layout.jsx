"use client";
import "./globals.css";
import { Inter } from "next/font/google";
import { AuthProvider } from "../context/AuthContext"; 
import { CommentsProvider } from "../context/CommentsContext";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        <AuthProvider>
          <CommentsProvider>
            {children}
          </CommentsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}