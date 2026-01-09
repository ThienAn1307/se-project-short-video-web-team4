const bcrypt = require("bcrypt");
const Admin = require("../models/Admin_mysql");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");

require("dotenv").config();

const AdminAuthService = {
  /**
   * Admin login
   * @param {Object} credentials - { username, password }
   * @returns {Object} - { accessToken, refreshToken, admin }
   */
  async login({ username, password }) {
    // Validate input
    if (!username || !password) {
      const err = new Error("Username and password are required");
      err.statusCode = 400;
      throw err;
    }

    // Find admin by username
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      const err = new Error("Invalid username or password");
      err.statusCode = 401;
      throw err;
    }

    // Check if admin account is active
    if (!admin.is_active) {
      const err = new Error("Admin account is deactivated");
      err.statusCode = 403;
      throw err;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) {
      const err = new Error("Invalid username or password");
      err.statusCode = 401;
      throw err;
    }

    // Update last login time
    await admin.update({ last_login: new Date() });

    // Generate tokens with admin role
    const accessToken = generateAccessToken({
      id: admin.admin_id,
      role: "admin",
      username: admin.username,
    });

    const refreshTokenValue = generateRefreshToken({
      id: admin.admin_id,
      role: "admin",
    });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      admin: {
        id: admin.admin_id,
        username: admin.username,
        email: admin.email,
        role: "admin",
        last_login: admin.last_login,
      },
    };
  },

  /**
   * Verify admin by ID
   * @param {Number} adminId
   * @returns {Object} - admin data
   */
  async verifyAdmin(adminId) {
    const admin = await Admin.findByPk(adminId);

    if (!admin) {
      const err = new Error("Admin not found");
      err.statusCode = 404;
      throw err;
    }

    if (!admin.is_active) {
      const err = new Error("Admin account is deactivated");
      err.statusCode = 403;
      throw err;
    }

    return {
      id: admin.admin_id,
      username: admin.username,
      email: admin.email,
      role: "admin",
    };
  },
};

module.exports = AdminAuthService;
