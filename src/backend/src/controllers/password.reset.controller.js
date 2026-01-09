const passwordResetService = require("../services/password.reset.service");

/**
 * Password Reset Controller
 */
const PasswordResetController = {
  /**
   * POST /api/auth/forgot-password
   * Gửi mã OTP để reset mật khẩu (không cần authentication)
   */
  async sendResetOTP(req, res) {
    try {
      const { username, email } = req.body;

      // Validate input
      if (!username || !email) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập username và email",
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Email không hợp lệ",
        });
      }

      const result = await passwordResetService.sendResetOTP(username, email);

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          email: result.email,
          expiresIn: result.expiresIn,
        },
      });
    } catch (error) {
      console.error("SEND RESET OTP CONTROLLER ERROR:", error);

      // Xử lý các loại lỗi cụ thể
      if (error.message === "Username and email are required") {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập đầy đủ thông tin",
        });
      }

      if (error.message === "Username or email is incorrect") {
        return res.status(404).json({
          success: false,
          message: "Username hoặc email không chính xác",
        });
      }

      if (error.message === "Account is inactive. Please contact support") {
        return res.status(403).json({
          success: false,
          message: "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ",
        });
      }

      if (error.message === "Failed to send password reset OTP email") {
        return res.status(500).json({
          success: false,
          message: "Không thể gửi email. Vui lòng thử lại sau",
        });
      }

      res.status(500).json({
        success: false,
        message: "Đã xảy ra lỗi khi gửi OTP",
      });
    }
  },

  /**
   * POST /api/auth/reset-password
   * Xác thực OTP và đặt lại mật khẩu (không cần authentication)
   */
  async resetPassword(req, res) {
    try {
      const { username, email, otpCode, newPassword } = req.body;

      // Validate input
      if (!username || !email || !otpCode || !newPassword) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập đầy đủ thông tin",
        });
      }

      // Validate OTP format (6 chữ số)
      if (!/^\d{6}$/.test(otpCode)) {
        return res.status(400).json({
          success: false,
          message: "Mã OTP phải là 6 chữ số",
        });
      }

      // Validate password
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: "Mật khẩu phải có ít nhất 6 ký tự",
        });
      }

      const result = await passwordResetService.resetPassword(
        username,
        email,
        otpCode,
        newPassword
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      console.error("RESET PASSWORD CONTROLLER ERROR:", error);

      // Xử lý các loại lỗi cụ thể
      if (error.message === "All fields are required") {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập đầy đủ thông tin",
        });
      }

      if (error.message === "Password must be at least 6 characters long") {
        return res.status(400).json({
          success: false,
          message: "Mật khẩu phải có ít nhất 6 ký tự",
        });
      }

      if (error.message === "Username or email is incorrect") {
        return res.status(404).json({
          success: false,
          message: "Username hoặc email không chính xác",
        });
      }

      if (error.message === "Account is inactive. Please contact support") {
        return res.status(403).json({
          success: false,
          message: "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ",
        });
      }

      if (error.message === "No OTP found. Please request a new one") {
        return res.status(400).json({
          success: false,
          message: "Không tìm thấy mã OTP. Vui lòng yêu cầu gửi lại",
        });
      }

      if (error.message === "OTP has expired. Please request a new one") {
        return res.status(400).json({
          success: false,
          message: "Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại",
        });
      }

      if (error.message === "Invalid OTP code") {
        return res.status(400).json({
          success: false,
          message: "Mã OTP không chính xác",
        });
      }

      res.status(500).json({
        success: false,
        message: "Đã xảy ra lỗi khi đặt lại mật khẩu",
      });
    }
  },
};

module.exports = PasswordResetController;
