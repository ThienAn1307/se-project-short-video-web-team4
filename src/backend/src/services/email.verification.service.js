const User = require("../models/User_mysql");
const emailService = require("./email.service");
const crypto = require("crypto");

/**
 * Email Verification Service - Xử lý logic xác thực email bằng OTP
 */
class EmailVerificationService {
  /**
   * Tạo mã OTP ngẫu nhiên 6 chữ số
   * @returns {string} OTP code
   */
  generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Gửi OTP đến email người dùng
   * @param {number} userId - ID người dùng
   * @returns {Promise<Object>} Result object
   */
  async sendOTP(userId) {
    try {
      // Tìm user
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error("User not found");
      }

      // Kiểm tra nếu là Google user
      if (user.type === "google") {
        throw new Error("Google users are already verified");
      }

      // Kiểm tra nếu đã verify rồi
      if (user.email_verified) {
        throw new Error("Email already verified");
      }

      // Kiểm tra email có tồn tại không
      if (!user.email) {
        throw new Error("User does not have an email address");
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
      await emailService.sendOTPEmail(
        user.email,
        otpCode,
        user.display_name || user.username
      );

      console.log(`OTP sent to user ${userId} (${user.email})`);

      return {
        success: true,
        message: "OTP has been sent to your email",
        email: this.maskEmail(user.email),
        expiresIn: 600, // seconds
      };
    } catch (error) {
      console.error("SEND OTP ERROR:", error);
      throw error;
    }
  }

  /**
   * Xác thực OTP
   * @param {number} userId - ID người dùng
   * @param {string} otpCode - Mã OTP người dùng nhập
   * @returns {Promise<Object>} Result object
   */
  async verifyOTP(userId, otpCode) {
    try {
      // Tìm user
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error("User not found");
      }

      // Kiểm tra đã verify chưa
      if (user.email_verified) {
        throw new Error("Email already verified");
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

      // OTP đúng - Cập nhật trạng thái
      await user.update({
        email_verified: true,
        otp_code: null,
        otp_expires: null,
      });

      // Gửi email thông báo thành công (không chặn flow nếu lỗi)
      emailService
        .sendVerificationSuccessEmail(
          user.email,
          user.display_name || user.username
        )
        .catch((err) => console.error("Failed to send success email:", err));

      console.log(`User ${userId} email verified successfully`);

      return {
        success: true,
        message: "Email verified successfully",
        user: {
          user_id: user.user_id,
          email: user.email,
          email_verified: true,
        },
      };
    } catch (error) {
      console.error("VERIFY OTP ERROR:", error);
      throw error;
    }
  }

  /**
   * Kiểm tra trạng thái xác thực email
   * @param {number} userId - ID người dùng
   * @returns {Promise<Object>} Verification status
   */
  async checkVerificationStatus(userId) {
    try {
      const user = await User.findByPk(userId, {
        attributes: ["user_id", "email", "email_verified", "type"],
      });

      if (!user) {
        throw new Error("User not found");
      }

      return {
        user_id: user.user_id,
        email: user.email,
        email_verified: user.email_verified,
        type: user.type,
        canVerify:
          user.type === "local" && !user.email_verified && !!user.email,
      };
    } catch (error) {
      console.error("CHECK VERIFICATION STATUS ERROR:", error);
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

module.exports = new EmailVerificationService();
