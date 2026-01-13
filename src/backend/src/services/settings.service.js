const User = require("../models/User_mysql");
const Block = require("../models/Block_mysql");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");

const SettingsService = {
    // ==================== PRIVACY SETTINGS ====================

    /**
     * Get privacy settings for a user
     * @param {number} userId - User ID
     * @returns {Object} Privacy settings
     */
    async getPrivacySettings(userId) {
        const user = await User.findByPk(userId, {
            attributes: ["user_id", "is_private"],
        });

        if (!user) {
            throw new Error("User not found");
        }

        return {
            isPrivate: user.is_private || false,
        };
    },

    /**
     * Update privacy settings
     * @param {number} userId - User ID
     * @param {boolean} isPrivate - Privacy setting
     * @returns {Object} Updated privacy settings
     */
    async updatePrivacySettings(userId, isPrivate) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Validate input
        if (typeof isPrivate !== "boolean") {
            throw new Error("isPrivate must be a boolean value");
        }

        await user.update({ is_private: isPrivate });

        return {
            isPrivate: user.is_private,
        };
    },

    // ==================== NOTIFICATION SETTINGS ====================

    /**
     * Get notification settings for a user
     * @param {number} userId - User ID
     * @returns {Object} Notification settings
     */
    async getNotificationSettings(userId) {
        const user = await User.findByPk(userId, {
            attributes: [
                "user_id",
                "notif_likes",
                "notif_comments",
                "notif_new_followers",
                "notif_mentions_tags",
            ],
        });

        if (!user) {
            throw new Error("User not found");
        }

        return {
            likes: user.notif_likes !== false, // Default true
            comments: user.notif_comments !== false,
            newFollowers: user.notif_new_followers !== false,
            mentionsAndTags: user.notif_mentions_tags !== false,
        };
    },

    /**
     * Update notification settings
     * @param {number} userId - User ID
     * @param {Object} settings - Notification settings to update
     * @returns {Object} Updated notification settings
     */
    async updateNotificationSettings(userId, settings) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        const updateData = {};

        // Only update provided settings
        if (settings.hasOwnProperty("likes")) {
            updateData.notif_likes = Boolean(settings.likes);
        }
        if (settings.hasOwnProperty("comments")) {
            updateData.notif_comments = Boolean(settings.comments);
        }
        if (settings.hasOwnProperty("newFollowers")) {
            updateData.notif_new_followers = Boolean(settings.newFollowers);
        }
        if (settings.hasOwnProperty("mentionsAndTags")) {
            updateData.notif_mentions_tags = Boolean(settings.mentionsAndTags);
        }

        await user.update(updateData);

        return {
            likes: user.notif_likes,
            comments: user.notif_comments,
            newFollowers: user.notif_new_followers,
            mentionsAndTags: user.notif_mentions_tags,
        };
    },

    // ==================== BLOCKED USERS ====================

    /**
     * Get list of blocked users
     * @param {number} userId - User ID
     * @returns {Array} List of blocked users
     */
    async getBlockedUsers(userId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Query from blocks table instead of blocked_users field
        const blocks = await Block.findAll({
            where: {
                blocker_id: userId,
            },
            include: [
                {
                    model: User,
                    as: "blockedUser",
                    attributes: ["user_id", "username", "display_name", "avatar_url"],
                },
            ],
        });

        return blocks.map((block) => ({
            id: block.blockedUser.user_id,
            username: block.blockedUser.username,
            display_name: block.blockedUser.display_name,
            avatar_url: block.blockedUser.avatar_url,
        }));
    },

    /**
     * Block a user
     * @param {number} userId - User ID who is blocking
     * @param {number} blockedUserId - User ID to block
     * @returns {Object} Success message
     */
    async blockUser(userId, blockedUserId) {
        // Validate
        if (userId === blockedUserId) {
            throw new Error("You cannot block yourself");
        }

        const user = await User.findByPk(userId);
        const userToBlock = await User.findByPk(blockedUserId);

        if (!user) {
            throw new Error("User not found");
        }

        if (!userToBlock) {
            throw new Error("User to block not found");
        }

        // Check if already blocked using Block model
        const existingBlock = await Block.findOne({
            where: {
                blocker_id: userId,
                blocked_id: blockedUserId,
            },
        });

        if (existingBlock) {
            throw new Error("User already blocked");
        }

        // Create block record
        await Block.create({
            blocker_id: userId,
            blocked_id: blockedUserId,
        });

        return {
            message: "User blocked successfully",
        };
    },

    /**
     * Unblock a user
     * @param {number} userId - User ID who is unblocking
     * @param {number} blockedUserId - User ID to unblock
     * @returns {Object} Success message
     */
    async unblockUser(userId, blockedUserId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Find block record using Block model
        const existingBlock = await Block.findOne({
            where: {
                blocker_id: userId,
                blocked_id: blockedUserId,
            },
        });

        if (!existingBlock) {
            throw new Error("User is not blocked");
        }

        // Delete block record
        await existingBlock.destroy();

        return {
            message: "User unblocked successfully",
        };
    },

    // ==================== PASSWORD MANAGEMENT ====================

    /**
     * Change user password
     * @param {number} userId - User ID
     * @param {string} currentPassword - Current password
     * @param {string} newPassword - New password
     * @returns {Object} Success message
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Verify current password
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password_hash
        );

        if (!isPasswordValid) {
            throw new Error("Mật khẩu hiện tại không đúng");
        }

        // Validate new password
        if (!newPassword || newPassword.length < 6) {
            throw new Error("Mật khẩu phải có ít nhất 6 ký tự");
        }

        // Check if new password has at least 1 letter and 1 number
        const hasLetter = /[a-zA-Z]/.test(newPassword);
        const hasNumber = /[0-9]/.test(newPassword);

        if (!hasLetter || !hasNumber) {
            throw new Error("Mật khẩu phải có ít nhất 1 chữ cái và 1 số");
        }

        // Hash new password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // Update password
        await user.update({ password_hash: hashedPassword });

        return {
            message: "Password updated successfully",
        };
    },

    // ==================== ACCOUNT DELETION ====================

    /**
     * Delete user account (soft delete)
     * @param {number} userId - User ID
     * @returns {Object} Success message
     */
    async deleteAccount(userId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Soft delete: set is_active to false
        await user.update({
            is_active: false,
            email: `deleted_${user.user_id}_${Date.now()}@deleted.local`, // Tạo email hợp lệ
            username: `deleted_${user.user_id}_${user.username || 'user'}`, // Prevent username conflicts
        });

        // Note: This is a soft delete. User data is preserved but account is deactivated.
        // Related data (videos, comments, follows) remain in database for data integrity.
        // To implement hard delete, additional cleanup would be needed in:
        // - Video service (delete or anonymize user's videos)
        // - Messaging service (remove from conversations)
        // - Interaction service (cancel all follows)
        // - Notification service (clear notifications)
        // - Auth service (invalidate all refresh tokens)

        return {
            message: "Account deleted successfully",
        };
    },

    // ==================== EMAIL VERIFICATION ====================

    /**
     * Send OTP to email for verification
     * @param {number} userId - User ID
     * @param {string} email - Email address to verify
     * @returns {Object} Success message
     */
    async sendEmailVerificationOTP(userId, email) {
        const EmailVerification = require("../models/EmailVerification_mongo");
        const emailService = require("./email.service");

        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            throw new Error("Invalid email format");
        }

        // Check if email already exists for another user
        const existingUser = await User.findOne({
            where: {
                email: email,
                user_id: { [Op.ne]: userId }, // Not the current user
            },
        });

        if (existingUser) {
            throw new Error("Email already in use by another account");
        }

        // Generate OTP
        const otp = emailService.generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Delete any existing OTP for this user
        await EmailVerification.deleteMany({ userId });

        // Save new OTP to database
        await EmailVerification.create({
            userId,
            email,
            otp,
            expiresAt,
            attempts: 0,
            isVerified: false,
        });

        // Send OTP email
        try {
            await emailService.sendOTPEmail(email, otp, user.username || user.display_name);
        } catch (error) {
            console.error("Failed to send OTP email:", error);
            throw new Error(
                "Failed to send OTP email. Please check email configuration."
            );
        }

        return {
            message: "OTP sent successfully to your email",
            email: email,
            expiresIn: "10 minutes",
        };
    },

    /**
     * Verify OTP and update email
     * @param {number} userId - User ID
     * @param {string} otp - OTP code to verify
     * @returns {Object} Success message
     */
    async verifyEmailOTP(userId, otp) {
        const EmailVerification = require("../models/EmailVerification_mongo");

        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Find the most recent OTP for this user
        const otpRecord = await EmailVerification.findOne({
            userId,
            isVerified: false,
        }).sort({ createdAt: -1 });

        if (!otpRecord) {
            throw new Error("No OTP found. Please request a new one.");
        }

        // Check if OTP is expired
        if (otpRecord.isExpired()) {
            await EmailVerification.deleteMany({ userId });
            throw new Error("OTP has expired. Please request a new one.");
        }

        // Check max attempts
        if (otpRecord.isMaxAttemptsReached()) {
            await EmailVerification.deleteMany({ userId });
            throw new Error(
                "Maximum verification attempts reached. Please request a new OTP."
            );
        }

        // Verify OTP
        if (otpRecord.otp !== otp) {
            // Increment attempts
            otpRecord.attempts += 1;
            await otpRecord.save();

            const remainingAttempts = 5 - otpRecord.attempts;
            throw new Error(
                `Invalid OTP. ${remainingAttempts} attempt(s) remaining.`
            );
        }

        // OTP is valid - update user email and verification status
        await user.update({
            email: otpRecord.email,
            is_verified: true,
        });

        // Mark OTP as verified and delete
        await EmailVerification.deleteMany({ userId });

        return {
            message: "Email verified successfully",
            email: otpRecord.email,
        };
    },

    // ==================== PROFILE UPDATE ====================

    /**
     * Update user profile information
     * @param {number} userId - User ID
     * @param {Object} profileData - Profile data to update
     * @returns {Object} Updated profile
     */
    async updateUserProfile(userId, profileData) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        const updateData = {};

        // Update display_name
        if (profileData.hasOwnProperty("display_name")) {
            if (
                profileData.display_name &&
                profileData.display_name.length > 100
            ) {
                throw new Error("Display name cannot exceed 100 characters");
            }
            updateData.display_name = profileData.display_name || null;
        }

        // Update bio
        if (profileData.hasOwnProperty("bio")) {
            updateData.bio = profileData.bio || null;
        }

        // Update email (but mark as unverified if changed)
        if (profileData.hasOwnProperty("email")) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (profileData.email && !emailRegex.test(profileData.email)) {
                throw new Error("Invalid email format");
            }

            // Check if email already exists for another user
            if (profileData.email) {
                const existingUser = await User.findOne({
                    where: {
                        email: profileData.email,
                        user_id: { [Op.ne]: userId },
                    },
                });

                if (existingUser) {
                    throw new Error("Email already in use by another account");
                }
            }

            // If email changed, reset verification
            if (profileData.email !== user.email) {
                updateData.email = profileData.email || null;
                updateData.is_verified = false;
            }
        }

        await user.update(updateData);

        return {
            user_id: user.user_id,
            username: user.username,
            email: user.email,
            display_name: user.display_name,
            bio: user.bio,
            is_verified: user.is_verified,
        };
    },
};

module.exports = SettingsService;

