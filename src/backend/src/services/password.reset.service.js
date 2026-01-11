const User = require("../models/User_mysql");
const emailService = require("./email.service");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

/**
 * Password Reset Service - Xử lý logic quên mật khẩu
 */
class PasswordResetService {
  /**
   * Tạo mã OTP ngẫu nhiên 6 chữ số
   * @returns {string} OTP code
   */
  generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Gửi OTP để reset mật khẩu
   * @param {string} username - Username của người dùng
   * @param {string} email - Email của người dùng
   * @returns {Promise<Object>} Result object
   */
  async sendResetOTP(username, email) {
    try {
      // Validate input
      if (!username || !email) {
        throw new Error("Username and email are required");
      }

      // Tìm user với username và email khớp
      const user = await User.findOne({
        where: {
          username: username,
          email: email,
          type: "local", // Chỉ cho phép local users reset password
        },
      });

      if (!user) {
        // Không tiết lộ thông tin cụ thể vì lý do bảo mật
        throw new Error("Username or email is incorrect");
      }

      // Kiểm tra account có bị khóa không
      if (!user.is_active) {
        throw new Error("Account is inactive. Please contact support");
      }

      // Tạo OTP
      const otpCode = this.generateOTP();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

      // Lưu OTP vào database
      await user.update({
        otp_code: otpCode,
        otp_expires: otpExpires,
      });

      // Gửi email
      await emailService.sendPasswordResetOTPEmail(
        user.email,
        otpCode,
        user.display_name || user.username
      );

      console.log(
        `Password reset OTP sent to user ${user.user_id} (${user.email})`
      );

      return {
        success: true,
        message: "OTP has been sent to your email",
        email: this.maskEmail(user.email),
        expiresIn: 600, // seconds
      };
    } catch (error) {
      console.error("SEND RESET OTP ERROR:", error);
      throw error;
    }
  }

  /**
   * Xác thực OTP và reset mật khẩu
   * @param {string} username - Username của người dùng
   * @param {string} email - Email của người dùng
   * @param {string} otpCode - Mã OTP người dùng nhập
   * @param {string} newPassword - Mật khẩu mới
   * @returns {Promise<Object>} Result object
   */
  async resetPassword(username, email, otpCode, newPassword) {
    try {
      // Validate input
      if (!username || !email || !otpCode || !newPassword) {
        throw new Error("All fields are required");
      }

      // Validate password strength
      if (newPassword.length < 6) {
        throw new Error("Password must be at least 6 characters long");
      }

      // Tìm user
      const user = await User.findOne({
        where: {
          username: username,
          email: email,
          type: "local",
        },
      });

      if (!user) {
        throw new Error("Username or email is incorrect");
      }

      // Kiểm tra account có bị khóa không
      if (!user.is_active) {
        throw new Error("Account is inactive. Please contact support");
      }

      // Kiểm tra OTP có tồn tại không
      if (!user.otp_code || !user.otp_expires) {
        throw new Error("No OTP found. Please request a new one");
      }

      // Kiểm tra OTP hết hạn chưa
      if (new Date() > new Date(user.otp_expires)) {
        // Xóa OTP cũ
        await user.update({
          otp_code: null,
          otp_expires: null,
        });
        throw new Error("OTP has expired. Please request a new one");
      }

      // Kiểm tra OTP có đúng không
      if (user.otp_code !== otpCode) {
        throw new Error("Invalid OTP code");
      }

      // OTP đúng - Hash mật khẩu mới
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Cập nhật mật khẩu và xóa OTP
      await user.update({
        password_hash: hashedPassword,
        otp_code: null,
        otp_expires: null,
      });

      // Gửi email thông báo mật khẩu đã được thay đổi (không chặn flow nếu lỗi)
      emailService
        .sendPasswordChangedEmail(
          user.email,
          user.display_name || user.username
        )
        .catch((err) =>
          console.error("Failed to send password changed email:", err)
        );

      console.log(`User ${user.user_id} password reset successfully`);

      return {
        success: true,
        message: "Password has been reset successfully",
      };
    } catch (error) {
      console.error("RESET PASSWORD ERROR:", error);
      throw error;
    }
  }

  /**
   * Ẩn một phần email để bảo mật
   * @param {string} email - Email address
   * @returns {string} Masked email
   */
  maskEmail(email) {
    if (!email) return "";

    const [username, domain] = email.split("@");
    const visibleChars = Math.min(3, Math.floor(username.length / 2));
    const maskedUsername = username.slice(0, visibleChars) + "***";

    return `${maskedUsername}@${domain}`;
  }
}

module.exports = new PasswordResetService();
