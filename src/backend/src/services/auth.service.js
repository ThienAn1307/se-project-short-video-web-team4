const bcrypt = require("bcrypt");
const User = require("../models/User_mysql");
const refreshToken = require("../models/refreshTokens.model");
const { users } = require("../config/mysql");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

require("dotenv").config();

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
    const refreshTokenValue = generateRefreshToken({ id: user.id });

    // save refresh token into db
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + process.env.JWT_REFRESH_EXPIRE); // CHECK THIS LINE AGAIN !!!
    await RefreshToken.create({
      userId: user._id,
      token: refreshTokenValue,
      expiresAt,
    });

    return { accessToken, refreshToken: refreshTokenValue };
  },

  async refresh(token) {
    const tokenDoc = await RefreshToken.findOne({ token });
    if (!tokenDoc) throw new Error("Invalid refresh token");

    const jwt = require("jsonwebtoken");

    return new Promise((resolve, reject) => {
      jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, payload) => {
        if (err) {
          // if token is expired, delete it from db
          await RefreshToken.deleteOne({ token });
          return reject(new Error("Refresh token expired"));
        }

        const newAccessToken = generateAccessToken({ id: payload.id });
        resolve({ accessToken: newAccessToken });
      });
    });
  },

  async logout(token) {
    await RefreshToken.deleteOne({ token });
  },
};

module.exports = AuthService;
