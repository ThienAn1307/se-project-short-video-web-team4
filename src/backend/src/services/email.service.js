const nodemailer = require("nodemailer");
const crypto = require("crypto");

/**
 * Email Service - Gửi email sử dụng Nodemailer
 */
class EmailService {
  constructor() {
    // Tạo transporter với Gmail
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD, 
      },
    });
  }

  /**
   * Generate random 6-digit OTP
   * @returns {string} - 6-digit OTP code
   */
  generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Gửi OTP verification email
   * @param {string} to - Email người nhận
   * @param {string} otpCode - Mã OTP 6 chữ số
   * @param {string} displayName - Tên hiển thị người dùng
   */
  async sendOTPEmail(to, otpCode, displayName = "User") {
    try {
      const mailOptions = {
        from: `"Top Top - Video App" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Xác thực Email - Top Top",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #FE2C55 0%, #FF6B9D 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .otp-box { background: white; border: 2px dashed #FE2C55; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
              .otp-code { font-size: 32px; font-weight: bold; color: #FE2C55; letter-spacing: 8px; }
              .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔐 Xác Thực Email</h1>
              </div>
              <div class="content">
                <p>Xin chào <strong>${displayName}</strong>,</p>
                <p>Bạn đã yêu cầu xác thực email cho tài khoản Top Top của mình.</p>
                <p>Vui lòng sử dụng mã OTP sau để hoàn tất xác thực:</p>
                
                <div class="otp-box">
                  <div class="otp-code">${otpCode}</div>
                  <p style="margin-top: 10px; color: #666;">Mã có hiệu lực trong <strong>10 phút</strong></p>
                </div>

                <div class="warning">
                  <strong>⚠️ Lưu ý:</strong> Không chia sẻ mã này với bất kỳ ai. Đội ngũ Top Top sẽ không bao giờ yêu cầu mã OTP của bạn.
                </div>

                <p>Nếu bạn không yêu cầu xác thực này, vui lòng bỏ qua email này.</p>
                
                <p>Trân trọng,<br><strong>Đội ngũ Top Top</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2026 Top Top. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log("OTP Email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("Error sending OTP email:", error);
      throw new Error("Failed to send OTP email");
    }
  }

  /**
   * Gửi email thông báo xác thực thành công
   * @param {string} to - Email người nhận
   * @param {string} displayName - Tên hiển thị người dùng
   */
  async sendVerificationSuccessEmail(to, displayName = "User") {
    try {
      const mailOptions = {
        from: `"Top Top - Video App" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Email đã được xác thực thành công - Top Top",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #10b981 0%, #34d399 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .success-icon { font-size: 64px; text-align: center; margin: 20px 0; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Xác Thực Thành Công!</h1>
              </div>
              <div class="content">
                <div class="success-icon">🎉</div>
                <p>Xin chào <strong>${displayName}</strong>,</p>
                <p>Email của bạn đã được xác thực thành công!</p>
                <p>Giờ đây bạn có thể:</p>
                <ul>
                  <li>✓ Sử dụng tính năng khôi phục mật khẩu</li>
                  <li>✓ Nhận thông báo quan trọng qua email</li>
                  <li>✓ Bảo mật tài khoản tốt hơn</li>
                </ul>
                <p>Cảm ơn bạn đã tin tưởng Top Top!</p>
                <p>Trân trọng,<br><strong>Đội ngũ Top Top</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2026 Top Top. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log("Success notification email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("Error sending success email:", error);
      // Không throw error vì đây chỉ là email thông báo
      return { success: false, error: error.message };
    }
  }

  /**
   * Gửi email OTP cho password reset
   * @param {string} to - Email người nhận
   * @param {string} otpCode - Mã OTP 6 chữ số
   * @param {string} displayName - Tên hiển thị người dùng
   */
  async sendPasswordResetOTPEmail(to, otpCode, displayName = "User") {
    try {
      const mailOptions = {
        from: `"Top Top - Video App" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Khôi phục mật khẩu - Top Top",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #FE2C55 0%, #FF6B9D 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .otp-box { background: white; border: 2px dashed #FE2C55; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
              .otp-code { font-size: 32px; font-weight: bold; color: #FE2C55; letter-spacing: 8px; }
              .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔑 Khôi Phục Mật Khẩu</h1>
              </div>
              <div class="content">
                <p>Xin chào <strong>${displayName}</strong>,</p>
                <p>Bạn đã yêu cầu khôi phục mật khẩu cho tài khoản Top Top của mình.</p>
                <p>Vui lòng sử dụng mã OTP sau để đặt lại mật khẩu:</p>
                
                <div class="otp-box">
                  <div class="otp-code">${otpCode}</div>
                  <p style="margin-top: 10px; color: #666;">Mã có hiệu lực trong <strong>10 phút</strong></p>
                </div>

                <div class="warning">
                  <strong>⚠️ Lưu ý:</strong> Không chia sẻ mã này với bất kỳ ai. Nếu bạn không yêu cầu khôi phục mật khẩu, vui lòng bỏ qua email này và đảm bảo tài khoản của bạn an toàn.
                </div>

                <p>Trân trọng,<br><strong>Đội ngũ Top Top</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2026 Top Top. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log("Password reset OTP email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("Error sending password reset OTP email:", error);
      throw new Error("Failed to send password reset OTP email");
    }
  }

  /**
   * Gửi email thông báo mật khẩu đã được thay đổi
   * @param {string} to - Email người nhận
   * @param {string} displayName - Tên hiển thị người dùng
   */
  async sendPasswordChangedEmail(to, displayName = "User") {
    try {
      const mailOptions = {
        from: `"Top Top - Video App" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Mật khẩu đã được thay đổi - Top Top",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #10b981 0%, #34d399 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .success-icon { font-size: 64px; text-align: center; margin: 20px 0; }
              .info-box { background: #e0f2fe; border-left: 4px solid #0284c7; padding: 12px; margin: 20px 0; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>✅ Mật Khẩu Đã Được Thay Đổi</h1>
              </div>
              <div class="content">
                <div class="success-icon">🔐</div>
                <p>Xin chào <strong>${displayName}</strong>,</p>
                <p>Mật khẩu của bạn đã được thay đổi thành công vào lúc <strong>${new Date().toLocaleString(
          "vi-VN"
        )}</strong>.</p>
                
                <div class="info-box">
                  <strong>ℹ️ Thông tin:</strong> Nếu bạn không thực hiện thay đổi này, vui lòng liên hệ với đội ngũ hỗ trợ ngay lập tức để bảo vệ tài khoản của bạn.
                </div>

                <p>Giờ đây bạn có thể đăng nhập bằng mật khẩu mới.</p>
                
                <p>Trân trọng,<br><strong>Đội ngũ Top Top</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2026 Top Top. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log("Password changed notification email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("Error sending password changed email:", error);
      // Không throw error vì đây chỉ là email thông báo
      return { success: false, error: error.message };
    }
  }

  /**
   * Gửi email reset password
   * @param {string} to - Email người nhận
   * @param {string} resetToken - Token reset password
   * @param {string} displayName - Tên hiển thị người dùng
   */
  async sendPasswordResetEmail(to, resetToken, displayName = "User") {
    try {
      const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"
        }/reset-password?token=${resetToken}`;

      const mailOptions = {
        from: `"Top Top - Video App" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Khôi phục mật khẩu - Top Top",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #FE2C55 0%, #FF6B9D 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .btn { display: inline-block; padding: 12px 30px; background: #FE2C55; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
              .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
              .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔑 Khôi Phục Mật Khẩu</h1>
              </div>
              <div class="content">
                <p>Xin chào <strong>${displayName}</strong>,</p>
                <p>Chúng tôi nhận được yêu cầu khôi phục mật khẩu cho tài khoản Top Top của bạn.</p>
                <p>Nhấn vào nút bên dưới để đặt lại mật khẩu:</p>
                
                <div style="text-align: center;">
                  <a href="${resetUrl}" class="btn">Đặt Lại Mật Khẩu</a>
                </div>

                <p style="font-size: 12px; color: #666;">
                  Hoặc copy link sau vào trình duyệt:<br>
                  <code style="background: #e9ecef; padding: 5px; display: inline-block; word-break: break-all;">${resetUrl}</code>
                </p>

                <div class="warning">
                  <strong>⚠️ Lưu ý:</strong> Link này có hiệu lực trong <strong>1 giờ</strong>. Nếu bạn không yêu cầu khôi phục mật khẩu, vui lòng bỏ qua email này.
                </div>

                <p>Trân trọng,<br><strong>Đội ngũ Top Top</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2026 Top Top. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log("Password reset email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("Error sending password reset email:", error);
      throw new Error("Failed to send password reset email");
    }
  }
}

module.exports = new EmailService();
