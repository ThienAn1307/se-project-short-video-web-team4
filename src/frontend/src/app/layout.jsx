"use client";
import "./globals.css";
import { Inter } from "next/font/google";
import { AuthProvider } from "../context/AuthContext";
import { CommentsProvider } from "../context/CommentsContext";
import { FollowProvider } from "../context/FollowContext";
import GoogleAuthProvider from "../context/GoogleAuthProvider";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        <GoogleAuthProvider>
          <AuthProvider>
            <FollowProvider>
              <CommentsProvider>{children}</CommentsProvider>
            </FollowProvider>
          </AuthProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
