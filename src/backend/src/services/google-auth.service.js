const googleClient = require("../config/google-oauth");
const User = require("../models/User_mysql");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

const GoogleAuthService = {
  /**
   * Generate Google OAuth URL for user to login
   */
  getAuthUrl() {
    const scopes = [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
    ];

    const url = googleClient.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      prompt: "consent",
    });

    return url;
  },

  /**
   * Handle Google OAuth callback
   * @param {string} code - Authorization code from Google
   */
  async handleCallback(code) {
    try {
      // Exchange authorization code for tokens
      const { tokens } = await googleClient.getToken(code);
      googleClient.setCredentials(tokens);

      // Verify the ID token and get user info
      const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      const { sub: googleId, email, name, picture } = payload;

      // Check if user exists
      let user = await User.findOne({
        where: {
          email: email,
        },
      });

      if (user) {
        // User exists - update if it's a local account
        if (user.type === "local") {
          // Convert local account to Google account
          user.type = "google";
          user.password_hash = googleId; // Store Google ID in password_hash field
          if (!user.display_name) {
            user.display_name = name;
          }
          if (!user.avatar_url) {
            user.avatar_url = picture;
          }
          await user.save();
        }
      } else {
        // Create new user
        // Generate unique username from email
        let username = email.split("@")[0];
        const baseUsername = username;
        let counter = 1;

        // Check if username exists, if yes, append number
        while (await User.findOne({ where: { username } })) {
          username = `${baseUsername}${counter}`;
          counter++;
        }

        user = await User.create({
          username,
          email,
          password_hash: googleId, // Store Google ID
          type: "google",
          display_name: name,
          avatar_url: picture,
          is_verified: true, // Google accounts are automatically verified
        });
      }

      // Check if user is banned
      if (user.is_banned) {
        throw new Error(
          "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin để biết thêm chi tiết."
        );
      }

      // Generate tokens
      const accessToken = generateAccessToken({ id: user.user_id });
      const refreshToken = generateRefreshToken({ id: user.user_id });

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.user_id,
          username: user.username,
          email: user.email,
          display_name: user.display_name,
          avatar_url: user.avatar_url,
          type: user.type,
        },
      };
    } catch (error) {
      console.error("Google OAuth Error:", error);
      throw new Error("Google authentication failed");
    }
  },

  /**
   * Verify Google ID Token (for frontend-initiated OAuth)
   * @param {string} idToken - Google ID token from frontend
   */
  async verifyGoogleToken(idToken) {
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      const { sub: googleId, email, name, picture } = payload;

      // Check if user exists
      let user = await User.findOne({
        where: {
          email: email,
        },
      });

      if (user) {
        // User exists
        if (user.type === "local") {
          // Convert local account to Google account
          user.type = "google";
          user.password_hash = googleId;
          if (!user.display_name) {
            user.display_name = name;
          }
          if (!user.avatar_url) {
            user.avatar_url = picture;
          }
          await user.save();
        }
      } else {
        // Create new user
        let username = email.split("@")[0];
        const baseUsername = username;
        let counter = 1;

        while (await User.findOne({ where: { username } })) {
          username = `${baseUsername}${counter}`;
          counter++;
        }

        user = await User.create({
          username,
          email,
          password_hash: googleId,
          type: "google",
          display_name: name,
          avatar_url: picture,
          is_verified: true,
        });
      }

      // Check if user is banned
      if (user.is_banned) {
        throw new Error(
          "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin để biết thêm chi tiết."
        );
      }

      // Generate tokens
      const accessToken = generateAccessToken({ id: user.user_id });
      const refreshToken = generateRefreshToken({ id: user.user_id });

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.user_id,
          username: user.username,
          email: user.email,
          display_name: user.display_name,
          avatar_url: user.avatar_url,
          type: user.type,
        },
      };
    } catch (error) {
      console.error("Google Token Verification Error:", error);
      throw new Error("Invalid Google token");
    }
  },
};

module.exports = GoogleAuthService;
