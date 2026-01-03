const User = require("../models/User_mysql");
const Video = require("../models/Video_mongo");
const Follow = require("../models/Follow_mysql");
const { Op } = require("sequelize");

const UserService = {
    // Lấy thông tin user theo ID
    async getUserById(userId) {
        const user = await User.findByPk(userId, {
            attributes: {
                exclude: ["password_hash"] // Không trả về password
            }
        });

        if (!user) {
            throw new Error("User not found");
        }

        return user;
    },

    // Cập nhật thông tin user
    async updateUser(userId, updateData) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        // Chỉ cho phép cập nhật các field nhất định
        const allowedFields = [
            "display_name",
            "bio",
            "avatar_url",
            "email"
        ];

        const sanitizedUpdate = {};
        for (const field of allowedFields) {
            if (updateData.hasOwnProperty(field)) {
                sanitizedUpdate[field] = updateData[field];
            }
        }

        // Validate email nếu có cập nhật
        if (sanitizedUpdate.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(sanitizedUpdate.email)) {
                throw new Error("Invalid email format");
            }

            // Check email đã tồn tại chưa
            const existingUser = await User.findOne({
                where: {
                    email: sanitizedUpdate.email,
                    user_id: { [Op.ne]: userId }
                }
            });

            if (existingUser) {
                throw new Error("Email already in use");
            }
        }

        await user.update(sanitizedUpdate);

        // Trả về user mới không có password
        const updatedUser = await User.findByPk(userId, {
            attributes: { exclude: ["password_hash"] }
        });

        return updatedUser;
    },

    // Tìm kiếm user theo username hoặc display_name
    async searchUsers({ keyword, page = 1, limit = 10 }) {
        const offset = (page - 1) * limit;

        const { count, rows } = await User.findAndCountAll({
            where: {
                [Op.or]: [
                    { username: { [Op.like]: `%${keyword}%` } },
                    { display_name: { [Op.like]: `%${keyword}%` } }
                ],
                is_active: true
            },
            attributes: { exclude: ["password_hash"] },
            limit,
            offset,
            order: [["follower_count", "DESC"]]
        });

        return {
            users: rows,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    },

    // Lấy danh sách video của user
    async getUserVideos(userId, { page = 1, limit = 10, includePrivate = false }) {
        // Kiểm tra user có tồn tại không
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        const skip = (page - 1) * limit;

        // Build query filter
        const filter = {
            user_id: parseInt(userId),
            is_deleted: false
        };
        
        // Nếu không phải chính chủ, chỉ lấy public videos
        if (!includePrivate) {
            filter.is_public = true;
        }

        const videos = await Video.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Video.countDocuments(filter);

        return {
            videos,
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        };
    },

    // Lấy danh sách followers của user
    async getUserFollowers(userId, { page = 1, limit = 20 }) {
        // Kiểm tra user có tồn tại không
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        const offset = (page - 1) * limit;

        // Lấy danh sách follower_id từ bảng follows
        const { count, rows } = await Follow.findAndCountAll({
            where: { following_id: userId },
            limit,
            offset,
            order: [["created_at", "DESC"]]
        });

        // Lấy thông tin chi tiết của các followers
        const followerIds = rows.map(f => f.follower_id);
        const followers = await User.findAll({
            where: { user_id: followerIds },
            attributes: { exclude: ["password_hash"] }
        });

        return {
            followers,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    },

    // Lấy danh sách following của user
    async getUserFollowing(userId, { page = 1, limit = 20 }) {
        // Kiểm tra user có tồn tại không
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        const offset = (page - 1) * limit;

        // Lấy danh sách following_id từ bảng follows
        const { count, rows } = await Follow.findAndCountAll({
            where: { follower_id: userId },
            limit,
            offset,
            order: [["created_at", "DESC"]]
        });

        // Lấy thông tin chi tiết của các following users
        const followingIds = rows.map(f => f.following_id);
        const following = await User.findAll({
            where: { user_id: followingIds },
            attributes: { exclude: ["password_hash"] }
        });

        return {
            following,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    }
};

module.exports = UserService;
