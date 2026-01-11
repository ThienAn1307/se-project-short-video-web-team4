const SettingsService = require("../services/settings.service");

const SettingsController = {
    // ==================== PRIVACY SETTINGS ====================

    /**
     * GET /api/users/settings/privacy
     * Get privacy settings
     */
    async getPrivacySettings(req, res) {
        try {
            const userId = req.user.id; // From auth middleware

            const settings = await SettingsService.getPrivacySettings(userId);

            res.status(200).json({
                success: true,
                data: settings,
            });
        } catch (error) {
            console.error("Error getting privacy settings:", error);
            res.status(500).json({
                message: error.message || "Failed to get privacy settings",
            });
        }
    },

    /**
     * PUT /api/users/settings/privacy
     * Update privacy settings
     */
    async updatePrivacySettings(req, res) {
        try {
            const userId = req.user.id;
            const { isPrivate } = req.body;

            if (isPrivate === undefined) {
                return res.status(400).json({
                    message: "isPrivate field is required",
                });
            }

            const settings = await SettingsService.updatePrivacySettings(
                userId,
                isPrivate
            );

            res.status(200).json({
                success: true,
                message: "Privacy settings updated",
                data: settings,
            });
        } catch (error) {
            console.error("Error updating privacy settings:", error);
            res.status(400).json({
                message: error.message || "Failed to update privacy settings",
            });
        }
    },

    // ==================== NOTIFICATION SETTINGS ====================

    /**
     * GET /api/users/settings/notifications
     * Get notification settings
     */
    async getNotificationSettings(req, res) {
        try {
            const userId = req.user.id;

            const settings = await SettingsService.getNotificationSettings(userId);

            res.status(200).json({
                success: true,
                data: settings,
            });
        } catch (error) {
            console.error("Error getting notification settings:", error);
            res.status(500).json({
                message: error.message || "Failed to get notification settings",
            });
        }
    },

    /**
     * PUT /api/users/settings/notifications
     * Update notification settings
     */
    async updateNotificationSettings(req, res) {
        try {
            const userId = req.user.id;
            const { likes, comments, newFollowers, mentionsAndTags } = req.body;

            const settings = await SettingsService.updateNotificationSettings(
                userId,
                {
                    likes,
                    comments,
                    newFollowers,
                    mentionsAndTags,
                }
            );

            res.status(200).json({
                success: true,
                message: "Notification settings updated",
                data: settings,
            });
        } catch (error) {
            console.error("Error updating notification settings:", error);
            res.status(400).json({
                message: error.message || "Failed to update notification settings",
            });
        }
    },

    // ==================== BLOCKED USERS ====================

    /**
     * GET /api/users/blocked
     * Get list of blocked users
     */
    async getBlockedUsers(req, res) {
        try {
            const userId = req.user.id;

            const blockedUsers = await SettingsService.getBlockedUsers(userId);

            res.status(200).json({
                success: true,
                data: blockedUsers,
            });
        } catch (error) {
            console.error("Error getting blocked users:", error);
            res.status(500).json({
                message: error.message || "Failed to get blocked users",
            });
        }
    },

    /**
     * POST /api/users/blocked/:userId
     * Block a user
     */
    async blockUser(req, res) {
        try {
            const userId = req.user.id;
            const blockedUserId = parseInt(req.params.userId);

            if (!blockedUserId || isNaN(blockedUserId)) {
                return res.status(400).json({
                    message: "Invalid user ID",
                });
            }

            const result = await SettingsService.blockUser(userId, blockedUserId);

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            console.error("Error blocking user:", error);
            const statusCode = error.message === "User to block not found" ? 404 : 400;
            res.status(statusCode).json({
                message: error.message || "Failed to block user",
            });
        }
    },

    /**
     * DELETE /api/users/blocked/:userId
     * Unblock a user
     */
    async unblockUser(req, res) {
        try {
            const userId = req.user.id;
            const blockedUserId = parseInt(req.params.userId);

            if (!blockedUserId || isNaN(blockedUserId)) {
                return res.status(400).json({
                    message: "Invalid user ID",
                });
            }

            const result = await SettingsService.unblockUser(userId, blockedUserId);

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            console.error("Error unblocking user:", error);
            res.status(400).json({
                message: error.message || "Failed to unblock user",
            });
        }
    },

    // ==================== PASSWORD MANAGEMENT ====================

    /**
     * PUT /api/users/password
     * Change password
     */
    async changePassword(req, res) {
        try {
            const userId = req.user.id;
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    message: "Current password and new password are required",
                });
            }

            const result = await SettingsService.changePassword(
                userId,
                currentPassword,
                newPassword
            );

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            console.error("Error changing password:", error);
            const statusCode = error.message === "Mật khẩu hiện tại không đúng" ? 401 : 400;
            res.status(statusCode).json({
                message: error.message || "Failed to change password",
            });
        }
    },

    // ==================== ACCOUNT DELETION ====================

    /**
     * DELETE /api/users/account
     * Delete account (soft delete)
     */
    async deleteAccount(req, res) {
        try {
            const userId = req.user.id;

            const result = await SettingsService.deleteAccount(userId);

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            console.error("Error deleting account:", error);
            res.status(500).json({
                message: error.message || "Failed to delete account",
            });
        }
    },

    // ==================== EMAIL VERIFICATION ====================

    /**
     * POST /api/users/email/send-otp
     * Send OTP to email for verification
     */
    async sendEmailOTP(req, res) {
        try {
            const userId = req.user.id;
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({
                    message: "Email is required",
                });
            }

            const result = await SettingsService.sendEmailVerificationOTP(
                userId,
                email
            );

            res.status(200).json({
                success: true,
                message: result.message,
                data: {
                    email: result.email,
                    expiresIn: result.expiresIn,
                },
            });
        } catch (error) {
            console.error("Error sending OTP:", error);
            res.status(400).json({
                message: error.message || "Failed to send OTP",
            });
        }
    },

    /**
     * POST /api/users/email/verify-otp
     * Verify OTP and update email
     */
    async verifyEmailOTP(req, res) {
        try {
            const userId = req.user.id;
            const { otp } = req.body;

            if (!otp) {
                return res.status(400).json({
                    message: "OTP is required",
                });
            }

            const result = await SettingsService.verifyEmailOTP(userId, otp);

            res.status(200).json({
                success: true,
                message: result.message,
                data: {
                    email: result.email,
                },
            });
        } catch (error) {
            console.error("Error verifying OTP:", error);
            res.status(400).json({
                message: error.message || "Failed to verify OTP",
            });
        }
    },

    // ==================== PROFILE UPDATE ====================

    /**
     * PUT /api/users/profile
     * Update user profile information
     */
    async updateProfile(req, res) {
        try {
            const userId = req.user.id;
            const { display_name, bio, email } = req.body;

            const updatedProfile = await SettingsService.updateUserProfile(
                userId,
                { display_name, bio, email }
            );

            res.status(200).json({
                success: true,
                message: "Profile updated successfully",
                data: updatedProfile,
            });
        } catch (error) {
            console.error("Error updating profile:", error);
            res.status(400).json({
                message: error.message || "Failed to update profile",
            });
        }
    },
};

module.exports = SettingsController;

