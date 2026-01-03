const express = require("express");
const router = express.Router();
const SettingsController = require("../controllers/settings.controller");
const { authenticateToken } = require("../middlewares/auth.middleware");

// All settings routes require authentication
router.use(authenticateToken);

// ==================== PRIVACY SETTINGS ====================
router.get("/users/settings/privacy", SettingsController.getPrivacySettings);
router.put("/users/settings/privacy", SettingsController.updatePrivacySettings);

// ==================== NOTIFICATION SETTINGS ====================
router.get(
    "/users/settings/notifications",
    SettingsController.getNotificationSettings
);
router.put(
    "/users/settings/notifications",
    SettingsController.updateNotificationSettings
);

// ==================== BLOCKED USERS ====================
router.get("/users/blocked", SettingsController.getBlockedUsers);
router.post("/users/blocked/:userId", SettingsController.blockUser);
router.delete("/users/blocked/:userId", SettingsController.unblockUser);

// ==================== PASSWORD MANAGEMENT ====================
router.put("/users/password", SettingsController.changePassword);

// ==================== ACCOUNT DELETION ====================
router.delete("/users/account", SettingsController.deleteAccount);

module.exports = router;
