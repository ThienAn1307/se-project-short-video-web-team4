"use client";

import { GoogleLogin } from "@react-oauth/google";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function GoogleLoginButton() {
  const { loginWithGoogle } = useAuth();
  const router = useRouter();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const idToken = credentialResponse.credential;

      // Gửi ID token lên server để verify
      const data = await authService.verifyGoogleToken(idToken);

      // Update auth context using loginWithGoogle
      if (data.user && data.accessToken) {
        loginWithGoogle(data.user, data.accessToken, data.refreshToken);
      }

      // Redirect to home page
      router.push("/");
    } catch (error) {
      console.error("Lỗi đăng nhập Google:", error);
      alert(error.message || "Đăng nhập Google thất bại");
    }
  };

  const handleGoogleError = () => {
    console.error("Google Login Failed");
    alert("Đăng nhập Google thất bại");
  };

  // Google sign-in is optional: without a client ID there is no
  // GoogleOAuthProvider above us, so rendering <GoogleLogin> would crash.
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  return (
    <div className="w-full">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        theme="outline"
        size="large"
        text="continue_with"
        shape="rectangular"
        logo_alignment="left"
        width="100%"
      />
    </div>
  );
}
