const express = require("express");
const router = express.Router();
const EmailVerificationController = require("../controllers/email.verification.controller");
const authMiddleware = require("../middlewares/auth.middleware");

/**
 * Email Verification Routes
 * Tất cả routes đều yêu cầu authentication
 */

// POST /api/user/email/send-otp - Gửi mã OTP đến email
router.post(
  "/email/send-otp",
  authMiddleware,
  EmailVerificationController.sendOTP
);

// POST /api/user/email/verify-otp - Xác thực mã OTP
router.post(
  "/email/verify-otp",
  authMiddleware,
  EmailVerificationController.verifyOTP
);

// GET /api/user/email/verification-status - Kiểm tra trạng thái xác thực
router.get(
  "/email/verification-status",
  authMiddleware,
  EmailVerificationController.checkStatus
);

module.exports = router;
