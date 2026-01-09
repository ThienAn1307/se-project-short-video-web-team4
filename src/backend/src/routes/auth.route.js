const express = require("express");
const router = express.Router();

const AuthController = require("../controllers/auth.controller");
const PasswordResetController = require("../controllers/password.reset.controller");

// Traditional authentication
router.post("/auth/register", AuthController.register);
router.post("/auth/login", AuthController.login);
router.post("/auth/token", AuthController.refreshToken);
router.post("/auth/logout", AuthController.logout);

// Password reset (forgot password)
router.post("/auth/forgot-password", PasswordResetController.sendResetOTP);
router.post("/auth/reset-password", PasswordResetController.resetPassword);

// Google OAuth routes
router.get("/auth/google", AuthController.googleLogin);
router.get("/auth/google/callback", AuthController.googleCallback);
router.post("/auth/google/verify", AuthController.googleVerify);

module.exports = router;
