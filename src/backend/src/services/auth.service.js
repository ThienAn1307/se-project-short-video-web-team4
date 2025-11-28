const bcrypt = require("bcrypt");
const User = require("../models/User_mysql");
const { users } = require("../config/mysql");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

let refreshTokens = []; // lưu refresh token hợp lệ

const AuthService = {
  async register({ username, password }) {
    const exists = users.find((u) => u.username === username);
    if (exists) throw new Error("Username already exists");

    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({
      id: Date.now(),
      username,
      passwordHash,
    });

    users.push(user);

    return { message: "Register success", userId: user.id };
  },

  async login({ username, password }) {
    const user = users.find((u) => u.username === username);
    if (!user) throw new Error("User not found");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new Error("Incorrect password");

    const accessToken = generateAccessToken({ id: user.id });
    const refreshToken = generateRefreshToken({ id: user.id });

    refreshTokens.push(refreshToken);

    return { accessToken, refreshToken };
  },

  async refresh(token) {
    if (!refreshTokens.includes(token)) {
      throw new Error("Invalid refresh token");
    }

    return new Promise((resolve, reject) => {
      const jwt = require("jsonwebtoken");

      jwt.verify(
        token,
        process.env.REFRESH_TOKEN_SECRET,
        (err, userPayload) => {
          if (err) return reject(new Error("Refresh token expired"));

          const newAccessToken = generateAccessToken({ id: userPayload.id });

          resolve({ accessToken: newAccessToken });
        }
      );
    });
  },

  async logout(refreshToken) {
    refreshTokens = refreshTokens.filter((t) => t !== refreshToken);
  },
};

module.exports = AuthService;
