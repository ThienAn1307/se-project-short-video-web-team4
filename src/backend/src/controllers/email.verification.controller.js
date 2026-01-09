const emailVerificationService = require("../services/email.verification.service");

/**
 * Email Verification Controller
 */
const EmailVerificationController = {
  /**
   * POST /api/user/email/send-otp
   * Gửi mã OTP đến email người dùng
   */
  async sendOTP(req, res) {
    try {
      const userId = req.user.id; // Từ JWT middleware

      const result = await emailVerificationService.sendOTP(userId);

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          email: result.email,
          expiresIn: result.expiresIn,
        },
      });
    } catch (error) {
      console.error("SEND OTP CONTROLLER ERROR:", error);

      // Xử lý các loại lỗi cụ thể
      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: "Người dùng không tồn tại",
        });
      }

      if (error.message === "Google users are already verified") {
        return res.status(400).json({
          success: false,
          message: "Tài khoản Google đã được xác thực tự động",
        });
      }

      if (error.message === "Email already verified") {
        return res.status(400).json({
          success: false,
          message: "Email đã được xác thực rồi",
        });
      }

      if (error.message === "User does not have an email address") {
        return res.status(400).json({
          success: false,
          message: "Tài khoản chưa có email",
        });
      }

      if (error.message === "Failed to send OTP email") {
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
   * POST /api/user/email/verify-otp
   * Xác thực mã OTP
   */
  async verifyOTP(req, res) {
    try {
      const userId = req.user.id; // Từ JWT middleware
      const { otpCode } = req.body;

      // Validate input
      if (!otpCode) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập mã OTP",
        });
      }

      // Validate OTP format (6 chữ số)
      if (!/^\d{6}$/.test(otpCode)) {
        return res.status(400).json({
          success: false,
          message: "Mã OTP phải là 6 chữ số",
        });
      }

      const result = await emailVerificationService.verifyOTP(userId, otpCode);

      res.status(200).json({
        success: true,
        message: result.message,
        data: result.user,
      });
    } catch (error) {
      console.error("VERIFY OTP CONTROLLER ERROR:", error);

      // Xử lý các loại lỗi cụ thể
      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: "Người dùng không tồn tại",
        });
      }

      if (error.message === "Email already verified") {
        return res.status(400).json({
          success: false,
          message: "Email đã được xác thực rồi",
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
        message: "Đã xảy ra lỗi khi xác thực OTP",
      });
    }
  },

  /**
   * GET /api/user/email/verification-status
   * Kiểm tra trạng thái xác thực email
   */
  async checkStatus(req, res) {
    try {
      const userId = req.user.id; // Từ JWT middleware

      const status = await emailVerificationService.checkVerificationStatus(
        userId
      );

      res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      console.error("CHECK STATUS CONTROLLER ERROR:", error);

      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: "Người dùng không tồn tại",
        });
      }

      res.status(500).json({
        success: false,
        message: "Đã xảy ra lỗi khi kiểm tra trạng thái",
      });
    }
  },
};

module.exports = EmailVerificationController;
