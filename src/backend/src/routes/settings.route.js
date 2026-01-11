const express = require("express");
const router = express.Router();
const SettingsController = require("../controllers/settings.controller");
const { authenticateToken } = require("../middlewares/auth.middleware");

// All settings routes require authentication
// router.use(authenticateToken);


// ==================== PRIVACY SETTINGS ====================
router.get("/users/settings/privacy", authenticateToken, SettingsController.getPrivacySettings);
router.put("/users/settings/privacy", authenticateToken, SettingsController.updatePrivacySettings);

// ==================== NOTIFICATION SETTINGS ====================
router.get(
    "/users/settings/notifications",
    authenticateToken,
    SettingsController.getNotificationSettings
);
router.put(
    "/users/settings/notifications",
    authenticateToken,
    SettingsController.updateNotificationSettings
);

// ==================== BLOCKED USERS ====================
router.get("/users/blocked", authenticateToken, SettingsController.getBlockedUsers);
router.post("/users/blocked/:userId", authenticateToken, SettingsController.blockUser);
router.delete("/users/blocked/:userId", authenticateToken, SettingsController.unblockUser);

// ==================== PASSWORD MANAGEMENT ====================
router.put("/users/password", authenticateToken, SettingsController.changePassword);

// ==================== ACCOUNT DELETION ====================
router.delete("/users/account", authenticateToken, SettingsController.deleteAccount);

// ==================== EMAIL VERIFICATION ====================
router.post("/users/email/send-otp", authenticateToken, SettingsController.sendEmailOTP);
router.post("/users/email/verify-otp", authenticateToken, SettingsController.verifyEmailOTP);

// ==================== PROFILE UPDATE ====================
router.put("/users/profile", authenticateToken, SettingsController.updateProfile);

module.exports = router;

