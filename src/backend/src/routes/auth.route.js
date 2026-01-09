const express = require("express");
const router = express.Router();

const AuthController = require("../controllers/auth.controller");

// Traditional authentication
router.post("/auth/register", AuthController.register);
router.post("/auth/login", AuthController.login);
router.post("/auth/token", AuthController.refreshToken);
router.post("/auth/logout", AuthController.logout);

// Google OAuth routes
router.get("/auth/google", AuthController.googleLogin);
router.get("/auth/google/callback", AuthController.googleCallback);
router.post("/auth/google/verify", AuthController.googleVerify);

module.exports = router;
