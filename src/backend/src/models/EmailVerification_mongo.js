const mongoose = require("mongoose");

/**
 * EmailVerification Model (MongoDB)
 * 
 * Lưu trữ OTP codes cho email verification
 * OTP sẽ tự động expire sau 10 phút
 */

const emailVerificationSchema = new mongoose.Schema(
    {
        userId: {
            type: Number,
            required: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        otp: {
            type: String,
            required: true,
        },
        // OTP sẽ expire sau 10 phút
        expiresAt: {
            type: Date,
            required: true,
            index: true,
        },
        // Track số lần verify sai để chống brute force
        attempts: {
            type: Number,
            default: 0,
        },
        // Đã verify thành công chưa
        isVerified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Index để tự động xóa documents đã hết hạn
emailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Method để check OTP còn valid không
emailVerificationSchema.methods.isExpired = function () {
    return new Date() > this.expiresAt;
};

// Method để check đã vượt quá số lần thử
emailVerificationSchema.methods.isMaxAttemptsReached = function () {
    return this.attempts >= 5; // Max 5 attempts
};

const EmailVerification = mongoose.model(
    "EmailVerification",
    emailVerificationSchema
);

module.exports = EmailVerification;
