const AuthService = require("../services/auth.service");
const GoogleAuthService = require("../services/google-auth.service");

const AuthController = {
  async register(req, res) {
    console.log("req.body =", req.body);
    try {
      const result = await AuthService.register(req.body);
      return res.status(201).json(result);
    } catch (err) {
      console.error("REGISTER ERROR:", err);
      return res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
      });
    }
  },

  async login(req, res) {
    try {
      const result = await AuthService.login(req.body);
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.statusCode || 401).json({
        message: err.message || "Login failed",
      });
    }
  },

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const result = await AuthService.refresh(refreshToken);
      res.json(result);
    } catch (err) {
      res.status(403).json({ message: err.message });
    }
  },

  async logout(req, res) {
    try {
      const { refreshToken } = req.body;
      await AuthService.logout(refreshToken);
      res.json({ message: "Logged out" });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  // Google OAuth Controllers
  async googleLogin(req, res) {
    try {
      const authUrl = GoogleAuthService.getAuthUrl();
      res.json({ url: authUrl });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async googleCallback(req, res) {
    try {
      const { code } = req.query;

      if (!code) {
        return res
          .status(400)
          .json({ message: "Authorization code is required" });
      }

      const result = await GoogleAuthService.handleCallback(code);

      // Redirect to frontend with tokens
      const frontendUrl = process.env.CORS_ORIGIN || "http://localhost:3000";
      const redirectUrl = `${frontendUrl}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;

      res.redirect(redirectUrl);
    } catch (err) {
      console.error("Google Callback Error:", err);
      const frontendUrl = process.env.CORS_ORIGIN || "http://localhost:3000";
      res.redirect(
        `${frontendUrl}/auth/error?message=${encodeURIComponent(err.message)}`
      );
    }
  },

  async googleVerify(req, res) {
    try {
      const { idToken } = req.body;

      if (!idToken) {
        return res.status(400).json({ message: "ID token is required" });
      }

      const result = await GoogleAuthService.verifyGoogleToken(idToken);
      res.json(result);
    } catch (err) {
      console.error("Google Verify Error:", err);
      res.status(401).json({ message: err.message });
    }
  },
};

module.exports = AuthController;
