const nodemailer = require("nodemailer");
require("dotenv").config();

/**
 * Email Service Utility
 * 
 * Sử dụng nodemailer để gửi email OTP verification
 * 
 * Environment Variables Required:
 * - EMAIL_SERVICE: 'gmail' hoặc email service khác
 * - EMAIL_USER: Email address để gửi
 * - EMAIL_PASSWORD: App password (không phải password thông thường)
 * 
 * Hướng dẫn tạo App Password cho Gmail:
 * 1. Vào https://myaccount.google.com/security
 * 2. Enable 2-Step Verification
 * 3. Tạo App Password tại https://myaccount.google.com/apppasswords
 * 4. Chọn "Mail" và "Other (Custom name)"
 * 5. Copy password vào .env file
 */

// Create transporter
const createTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
        console.warn("⚠️  Email credentials not configured. OTP emails will not be sent.");
        return null;
    }

    return nodemailer.createTransporter({
        service: process.env.EMAIL_SERVICE || "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });
};

/**
 * Send OTP verification email
 * @param {string} to - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @param {string} username - Username for personalization
 * @returns {Promise<Object>} - Email send result
 */
const sendOTPEmail = async (to, otp, username = "User") => {
    const transporter = createTransporter();

    if (!transporter) {
        throw new Error(
            "Email service not configured. Please set EMAIL_USER and EMAIL_PASSWORD in .env"
        );
    }

    const mailOptions = {
        from: `"Short Video Platform" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: "Email Verification - OTP Code",
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .container {
                        background-color: #f9f9f9;
                        border-radius: 10px;
                        padding: 30px;
                        border: 1px solid #e0e0e0;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                    }
                    .otp-box {
                        background-color: #ffffff;
                        border: 2px dashed #ff0050;
                        border-radius: 8px;
                        padding: 20px;
                        text-align: center;
                        margin: 20px 0;
                    }
                    .otp-code {
                        font-size: 32px;
                        font-weight: bold;
                        color: #ff0050;
                        letter-spacing: 8px;
                        font-family: 'Courier New', monospace;
                    }
                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        font-size: 12px;
                        color: #666;
                    }
                    .warning {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 12px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="color: #ff0050; margin: 0;">📧 Email Verification</h1>
                    </div>
                    
                    <p>Xin chào <strong>${username}</strong>,</p>
                    
                    <p>Bạn đã yêu cầu xác thực email cho tài khoản Short Video Platform. Vui lòng sử dụng mã OTP dưới đây để hoàn tất quá trình xác thực:</p>
                    
                    <div class="otp-box">
                        <div style="font-size: 14px; color: #666; margin-bottom: 10px;">Mã OTP của bạn:</div>
                        <div class="otp-code">${otp}</div>
                        <div style="font-size: 12px; color: #999; margin-top: 10px;">Mã có hiệu lực trong 10 phút</div>
                    </div>
                    
                    <div class="warning">
                        <strong>⚠️ Lưu ý bảo mật:</strong>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Không chia sẻ mã OTP này với bất kỳ ai</li>
                            <li>Nhân viên hỗ trợ sẽ không bao giờ yêu cầu mã OTP của bạn</li>
                            <li>Nếu bạn không yêu cầu xác thực email này, vui lòng bỏ qua email này</li>
                        </ul>
                    </div>
                    
                    <p>Nếu gặp vấn đề gì, vui lòng liên hệ với chúng tôi.</p>
                    
                    <div class="footer">
                        <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                        <p>&copy; 2026 Short Video Platform. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `
Xin chào ${username},

Bạn đã yêu cầu xác thực email cho tài khoản Short Video Platform.

Mã OTP của bạn là: ${otp}

Mã này có hiệu lực trong 10 phút.

⚠️ Lưu ý: Không chia sẻ mã OTP này với bất kỳ ai.

Nếu bạn không yêu cầu xác thực email này, vui lòng bỏ qua email này.

---
Email này được gửi tự động, vui lòng không trả lời.
© 2026 Short Video Platform
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("✅ Email sent successfully:", info.messageId);
        return {
            success: true,
            messageId: info.messageId,
        };
    } catch (error) {
        console.error("❌ Error sending email:", error);
        throw new Error("Failed to send OTP email: " + error.message);
    }
};

/**
 * Generate random 6-digit OTP
 * @returns {string} - 6-digit OTP code
 */
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = {
    sendOTPEmail,
    generateOTP,
};
