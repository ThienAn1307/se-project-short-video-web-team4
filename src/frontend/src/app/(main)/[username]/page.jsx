"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch user profile data
    setLoading(false);
  }, [params.username]);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-gray-300 border-t-[#FE2C55] rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">
          Profile: {params.username}
        </h1>
        <p className="text-gray-500">
          User profile page - Coming soon
        </p>
      </div>
    </div>
  );
}
