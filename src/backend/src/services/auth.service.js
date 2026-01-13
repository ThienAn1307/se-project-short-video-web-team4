const bcrypt = require("bcrypt");
const User = require("../models/User_mysql");
const RefreshToken = require("../models/RefreshToken_mongo");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

// process variables in .env
require("dotenv").config();

const AuthService = {
  async register({ username, password }) {
    // validate input
    if (!username || username.trim() === "") {
      const err = new Error("Không được để trống username");
      err.statusCode = 400;
      throw err;
    }

    if (username.trim().length > 50) {
      const err = new Error("Username không được vượt quá 50 ký tự");
      err.statusCode = 400;
      throw err;
    }

    if (!password || password.length < 6) {
      const err = new Error("Mật khẩu phải có ít nhất 6 ký tự");
      err.statusCode = 400;
      throw err;
    }
    if (!/[A-Za-z]/.test(password)) {
      const err = new Error("Mật khẩu phải chứa ít nhất một chữ cái");
      err.statusCode = 400;
      throw err;
    }
    if (!/[0-9]/.test(password)) {
      const err = new Error("Mật khẩu phải chứa ít nhất một chữ số");
      err.statusCode = 400;
      throw err;
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      const err = new Error("Mật khẩu phải chứa ít nhất một ký tự đặc biệt");
      err.statusCode = 400;
      throw err;
    }

    const cleanUsername = username.trim();
    const exists = await User.findOne({ where: { username: cleanUsername } });
    if (exists) {
      const err = new Error("Username already exists");
      err.statusCode = 409;
      throw err;
    }

    // hash password
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: cleanUsername,
      password_hash: passwordHash,
    });

    return { message: "Register success", userId: user.user_id };
  },

  async login({ username, password }) {
    // validate input
    if (!username || !password) {
      const err = new Error("Username and password are required");
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      const err = new Error("Invalid username or password");
      err.statusCode = 401;
      throw err;
    }

    // Check if user is banned
    if (user.is_banned) {
      const err = new Error(
        "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin để biết thêm chi tiết."
      );
      err.statusCode = 403;
      throw err;
    }

    // Check if account is deleted (is_active = false)
    if (user.is_active === false) {
      const err = new Error(
        "Tài khoản này đã bị xóa. Vui lòng liên hệ admin nếu bạn cho rằng đây là sai sót."
      );
      err.statusCode = 403;
      throw err;
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      const err = new Error("Invalid username or password");
      err.statusCode = 401;
      throw err;
    }

    const accessToken = generateAccessToken({ id: user.user_id });
    const refreshTokenValue = generateRefreshToken({ id: user.user_id });

    // save refresh token into db
    // const expiresAt = new Date();

    // expiresAt.setDate(expiresAt.getDate() + Number(process.env.JWT_REFRESH_EXPIRE)); // CHECK THIS LINE AGAIN !!!

    // await RefreshToken.create({
    //   userId: user.user_id,
    //   token: refreshTokenValue,
    //   expiresAt,
    // });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      user: {
        id: user.user_id,
        username: user.username,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
      },
    };
  },

  async refresh(token) {
    const tokenDoc = await RefreshToken.findOne({ where: { token } });
    if (!tokenDoc) throw new Error("Invalid refresh token!");

    const jwt = require("jsonwebtoken");

    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        process.env.REFRESH_TOKEN_SECRET,
        async (err, payload) => {
          if (err) {
            // if token is expired, delete it from db
            await RefreshToken.destroy({ where: { token } });
            return reject(new Error("Refresh token expired"));
          }

          const newAccessToken = generateAccessToken({ id: payload.id });
          resolve({ accessToken: newAccessToken });
        }
      );
    });
  },

  async logout(token) {
    await RefreshToken.deleteOne({ where: { token } });
  },
};

module.exports = AuthService;
