const User = require("../models/User_mysql");
const Video = require("../models/Video_mongo");
const Report = require("../models/Report_mysql");
const Admin = require("../models/Admin_mysql");
const Follow = require("../models/Follow_mysql");
const Comment = require("../models/Comment_mongo");
const Like = require("../models/Like_mongo");
const { Op } = require("sequelize");

const AdminService = {
    // GET /api/admin/stats - Thống kê dashboard
    async getDashboardStats() {
        try {
            // Đếm tổng số users
            const totalUsers = await User.count({
                where: { is_active: true }
            });

            // Đếm users mới trong 30 ngày
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const newUsers = await User.count({
                where: {
                    created_at: { [Op.gte]: thirtyDaysAgo }
                }
            });

            // Đếm tổng số videos
            const totalVideos = await Video.countDocuments({
                is_deleted: false
            });

            // Đếm videos mới trong 30 ngày
            const newVideos = await Video.countDocuments({
                is_deleted: false,
                createdAt: { $gte: thirtyDaysAgo }
            });

            // Đếm tổng lượt xem
            const viewsResult = await Video.aggregate([
                { $match: { is_deleted: false } },
                { $group: { _id: null, total: { $sum: "$views_count" } } }
            ]);
            const totalViews = viewsResult.length > 0 ? viewsResult[0].total : 0;

            // Đếm tổng likes
            const totalLikes = await Like.countDocuments();

            // Đếm tổng comments
            const totalComments = await Comment.countDocuments({
                is_deleted: false
            });

            // Đếm reports đang pending
            const pendingReports = await Report.count({
                where: { status: "pending" }
            });

            // Đếm reports đang reviewing
            const reviewingReports = await Report.count({
                where: { status: "reviewing" }
            });

            // Top 5 users theo followers
            const topUsers = await User.findAll({
                where: { is_active: true },
                attributes: ["user_id", "username", "display_name", "follower_count", "avatar_url"],
                order: [["follower_count", "DESC"]],
                limit: 5
            });

            // Top 5 videos theo views
            const topVideos = await Video.find({ is_deleted: false })
                .sort({ views_count: -1 })
                .limit(5)
                .select("title user_id views_count likes_count comments_count thumbnail_url");

            return {
                users: {
                    total: totalUsers,
                    new: newUsers
                },
                videos: {
                    total: totalVideos,
                    new: newVideos
                },
                engagement: {
                    totalViews,
                    totalLikes,
                    totalComments
                },
                reports: {
                    pending: pendingReports,
                    reviewing: reviewingReports
                },
                topUsers,
                topVideos
            };
        } catch (err) {
            throw new Error(`Failed to get dashboard stats: ${err.message}`);
        }
    },

    // GET /api/admin/users - Quản lý users
    async getUsers({ page = 1, limit = 20, search = "", status = "all" }) {
        const offset = (page - 1) * limit;

        // Build where clause
        const whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                { username: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
                { display_name: { [Op.like]: `%${search}%` } }
            ];
        }

        if (status !== "all") {
            if (status === "active") {
                whereClause.is_active = true;
            } else if (status === "inactive") {
                whereClause.is_active = false;
            } else if (status === "verified") {
                whereClause.is_verified = true;
            }
        }

        const { count, rows } = await User.findAndCountAll({
            where: whereClause,
            attributes: { exclude: ["password_hash"] },
            limit,
            offset,
            order: [["created_at", "DESC"]]
        });

        return {
            users: rows,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    },

    // POST /api/admin/users/:id/ban - Khóa user
    async banUser(userId, adminId, reason) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        if (!user.is_active) {
            throw new Error("User is already banned");
        }

        // Update user status
        await user.update({ is_active: false });

        // Log admin action (có thể tạo bảng AdminLog nếu cần)
        console.log(`Admin ${adminId} banned user ${userId}. Reason: ${reason}`);

        return {
            message: "User banned successfully",
            user: {
                user_id: user.user_id,
                username: user.username,
                is_active: user.is_active
            },
            bannedBy: adminId,
            reason,
            bannedAt: new Date()
        };
    },

    // POST /api/admin/users/:id/unban - Mở khóa user
    async unbanUser(userId, adminId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error("User not found");
        }

        if (user.is_active) {
            throw new Error("User is not banned");
        }

        // Update user status
        await user.update({ is_active: true });

        console.log(`Admin ${adminId} unbanned user ${userId}`);

        return {
            message: "User unbanned successfully",
            user: {
                user_id: user.user_id,
                username: user.username,
                is_active: user.is_active
            },
            unbannedBy: adminId,
            unbannedAt: new Date()
        };
    },

    // GET /api/admin/posts - Quản lý posts
    async getPosts({ page = 1, limit = 20, search = "", status = "all", sortBy = "-createdAt" }) {
        const skip = (page - 1) * limit;

        // Build filter
        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (status !== "all") {
            if (status === "public") {
                filter.is_public = true;
                filter.is_deleted = false;
            } else if (status === "private") {
                filter.is_public = false;
                filter.is_deleted = false;
            } else if (status === "deleted") {
                filter.is_deleted = true;
            }
        }

        // Parse sortBy
        const sortObj = {};
        if (sortBy.startsWith("-")) {
            sortObj[sortBy.slice(1)] = -1;
        } else {
            sortObj[sortBy] = 1;
        }

        const videos = await Video.find(filter)
            .sort(sortObj)
            .skip(skip)
            .limit(limit);

        const total = await Video.countDocuments(filter);

        return {
            posts: videos,
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        };
    },

    // DELETE /api/admin/posts/:id - Xóa post
    async deletePost(postId, adminId, reason) {
        const post = await Video.findById(postId);

        if (!post) {
            throw new Error("Post not found");
        }

        if (post.is_deleted) {
            throw new Error("Post is already deleted");
        }

        // Soft delete
        post.is_deleted = true;
        await post.save();

        console.log(`Admin ${adminId} deleted post ${postId}. Reason: ${reason}`);

        return {
            message: "Post deleted successfully",
            post: {
                _id: post._id,
                title: post.title,
                is_deleted: post.is_deleted
            },
            deletedBy: adminId,
            reason,
            deletedAt: new Date()
        };
    },

    // GET /api/admin/reports - Xem báo cáo
    async getReports({ page = 1, limit = 20, status = "all", type = "all" }) {
        const offset = (page - 1) * limit;

        // Build where clause
        const whereClause = {};

        if (status !== "all") {
            whereClause.status = status;
        }

        if (type !== "all") {
            whereClause.reported_type = type;
        }

        const { count, rows } = await Report.findAndCountAll({
            where: whereClause,
            limit,
            offset,
            order: [["created_at", "DESC"]],
            include: [
                {
                    model: User,
                    as: "reporter",
                    attributes: ["user_id", "username", "display_name", "avatar_url"]
                }
            ]
        });

        return {
            reports: rows,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    },

    // PUT /api/admin/reports/:id - Xử lý report
    async handleReport(reportId, adminId, { status, action }) {
        const report = await Report.findByPk(reportId);

        if (!report) {
            throw new Error("Report not found");
        }

        // Validate status
        const validStatuses = ["reviewing", "resolved", "rejected"];
        if (!validStatuses.includes(status)) {
            throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
        }

        // Update report
        await report.update({
            status,
            reviewed_by: adminId,
            reviewed_at: new Date()
        });

        // Thực hiện action nếu có
        if (action && status === "resolved") {
            if (action === "ban_user" && report.reported_type === "user") {
                await this.banUser(report.reported_id, adminId, `Report #${reportId}: ${report.reason}`);
            } else if (action === "delete_post" && report.reported_type === "video") {
                await this.deletePost(report.reported_id, adminId, `Report #${reportId}: ${report.reason}`);
            }
        }

        console.log(`Admin ${adminId} handled report ${reportId}. Status: ${status}, Action: ${action || "none"}`);

        return {
            message: "Report handled successfully",
            report: {
                report_id: report.report_id,
                status: report.status,
                reviewed_by: adminId,
                reviewed_at: report.reviewed_at
            },
            action: action || "none"
        };
    }
};

module.exports = AdminService;
