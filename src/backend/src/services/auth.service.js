const bcrypt = require("bcrypt");
const User = require("../models/User_mysql");
const RefreshToken = require("../models/RefreshToken_mongo");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

// process variables in .env
require("dotenv").config();

const AuthService = {
  async register({ username, email, password }) {
    const exists = await User.findOne({ where: { username } });
    if (exists) throw new Error("Username already exists!");

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email, 
      password_hash: passwordHash,
    });

    return { message: "Register success", userId: user.user_id };
  },

  async login({ username, password }) {
    const user = await User.findOne({ where: { username } });
    if (!user) throw new Error("User not found!");

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new Error("Incorrect password!");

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
        avatar_url: user.avatar_url
      }
    };
  },

  async refresh(token) {
    const tokenDoc = await RefreshToken.findOne({ where: { token } });
    if (!tokenDoc) throw new Error("Invalid refresh token!");

    const jwt = require("jsonwebtoken");

    return new Promise(( resolve, reject ) => {
      jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, payload) => {
        if (err) {
          // if token is expired, delete it from db
          await RefreshToken.destroy({ where: { token } });
          return reject(new Error("Refresh token expired"));
        }

        const newAccessToken = generateAccessToken({ id: payload.id });
        resolve({ accessToken: newAccessToken });
      });
    });
  },

  async logout(token) {
    await RefreshToken.deleteOne({ where: { token } });
  },
};

module.exports = AuthService;
