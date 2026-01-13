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
  async getDashboardStats(timeRange = "all") {
    try {
      let periodStart = null;

      // If not "all", calculate period start time
      if (timeRange !== "all") {
        let hours;
        switch (timeRange) {
          case "30m":
            hours = 0.5;
            break;
          case "1h":
            hours = 1;
            break;
          case "3h":
            hours = 3;
            break;
          case "24h":
            hours = 24;
            break;
          default:
            hours = 24;
        }
        const now = new Date();
        periodStart = new Date(now.getTime() - hours * 60 * 60 * 1000);
      }

      // Count users (exclude deleted accounts)
      let usersCount;
      if (timeRange === "all") {
        usersCount = await User.count({
          where: { is_active: true },
        });
      } else {
        usersCount = await User.count({
          where: {
            created_at: { [Op.gte]: periodStart },
            is_active: true,
          },
        });
      }

      // Count videos
      let videosCount;
      if (timeRange === "all") {
        videosCount = await Video.countDocuments({
          is_deleted: false,
        });
      } else {
        videosCount = await Video.countDocuments({
          is_deleted: false,
          createdAt: { $gte: periodStart },
        });
      }

      // Count reports (pending + reviewing)
      let reportsCount;
      if (timeRange === "all") {
        const pending = await Report.count({
          where: { status: "pending" },
        });
        const reviewing = await Report.count({
          where: { status: "reviewing" },
        });
        reportsCount = pending + reviewing;
      } else {
        reportsCount = await Report.count({
          where: {
            created_at: { [Op.gte]: periodStart },
            status: { [Op.in]: ["pending", "reviewing"] },
          },
        });
      }

      // Đếm tổng lượt xem
      const viewsResult = await Video.aggregate([
        { $match: { is_deleted: false } },
        { $group: { _id: null, total: { $sum: "$views_count" } } },
      ]);
      const totalViews = viewsResult.length > 0 ? viewsResult[0].total : 0;

      // Đếm tổng likes
      const totalLikes = await Like.countDocuments();

      // Đếm tổng comments
      const totalComments = await Comment.countDocuments({
        is_deleted: false,
      });

      // Top 5 users theo followers
      const topUsers = await User.findAll({
        where: { is_active: true },
        attributes: [
          "user_id",
          "username",
          "display_name",
          "follower_count",
          "avatar_url",
        ],
        order: [["follower_count", "DESC"]],
        limit: 5,
      });

      // Top 5 videos theo views
      const topVideos = await Video.find({ is_deleted: false })
        .sort({ views_count: -1 })
        .limit(5)
        .select(
          "title user_id views_count likes_count comments_count thumbnail_url"
        );

      return {
        users: {
          count: usersCount,
        },
        videos: {
          count: videosCount,
        },
        engagement: {
          totalViews,
          totalLikes,
          totalComments,
        },
        reports: {
          count: reportsCount,
        },
        topUsers,
        topVideos,
      };
    } catch (err) {
      throw new Error(`Failed to get dashboard stats: ${err.message}`);
    }
  },

  // GET /api/admin/users - Quản lý users
  async getUsers({ page = 1, limit = 20, search = "", status = "all" }) {
    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause = {
      is_active: true, // Always exclude deleted accounts
    };

    if (search) {
      whereClause[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { display_name: { [Op.like]: `%${search}%` } },
      ];
    }

    if (status !== "all") {
      if (status === "banned") {
        whereClause.is_banned = true;
      } else if (status === "verified") {
        whereClause.is_verified = true;
      }
      // Note: 'active' and 'inactive' filters removed since we only show is_active=true users
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ["password_hash"] },
      limit,
      offset,
      order: [["created_at", "DESC"]],
    });

    return {
      users: rows,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
    };
  },

  // POST /api/admin/users/:id/ban - Khóa user
  async banUser(userId, adminId, reason) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error("User not found");
    }

    if (user.is_banned) {
      throw new Error("User is already banned");
    }

    // Update user status
    await user.update({
      is_banned: true,
      banned_at: new Date(),
      banned_by: adminId,
      ban_reason: reason,
    });

    // Log admin action (có thể tạo bảng AdminLog nếu cần)
    console.log(`Admin ${adminId} banned user ${userId}. Reason: ${reason}`);

    return {
      message: "User banned successfully",
      user: {
        user_id: user.user_id,
        username: user.username,
        is_banned: user.is_banned,
        banned_at: user.banned_at,
      },
      bannedBy: adminId,
      reason,
      bannedAt: new Date(),
    };
  },

  // POST /api/admin/users/:id/unban - Mở khóa user
  async unbanUser(userId, adminId) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.is_banned) {
      throw new Error("User is not banned");
    }

    // Update user status
    await user.update({
      is_banned: false,
      banned_at: null,
      banned_by: null,
      ban_reason: null,
    });

    console.log(`Admin ${adminId} unbanned user ${userId}`);

    return {
      message: "User unbanned successfully",
      user: {
        user_id: user.user_id,
        username: user.username,
        is_banned: user.is_banned,
      },
      unbannedBy: adminId,
      unbannedAt: new Date(),
    };
  },

  // GET /api/admin/posts - Quản lý posts
  async getPosts({
    page = 1,
    limit = 20,
    search = "",
    status = "all",
    sortBy = "-createdAt",
  }) {
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (status !== "all") {
      if (status === "public") {
        filter.privacy = "public";
        filter.is_deleted = false;
      } else if (status === "private") {
        // Riêng tư bao gồm cả "followers" và "private"
        filter.privacy = { $in: ["followers", "private"] };
        filter.is_deleted = false;
      } else if (status === "deleted") {
        filter.is_deleted = true;
      }
    } else {
      // Mặc định không hiển thị video đã xóa khi status = "all"
      filter.is_deleted = false;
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
      pages: Math.ceil(total / limit),
    };
  },

  // GET /api/admin/posts/:id - Xem chi tiết post (admin có thể xem tất cả)
  async getPostById(postId) {
    const PostService = require("./post.service");
    // Admin có thể xem tất cả posts không cần kiểm tra privacy
    return await PostService.getPostById(postId, null, true);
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
        is_deleted: post.is_deleted,
      },
      deletedBy: adminId,
      reason,
      deletedAt: new Date(),
    };
  },

  // DELETE /api/admin/comments/:id - Xóa comment (Admin bypass ownership)
  async deleteComment(commentId, adminId, reason) {
    const Comment = require("../models/Comment_mongo");

    // Find the comment
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new Error("Comment not found");
    }

    // Check if already deleted
    if (comment.is_deleted) {
      throw new Error("Comment already deleted");
    }

    let totalDeletedCount = 1; // Count this comment

    // If this is a parent comment, also soft delete all its replies
    if (!comment.parent_id) {
      // Find all replies (children) of this comment
      const replies = await Comment.find({
        parent_id: commentId,
        is_deleted: false,
      });

      if (replies.length > 0) {
        // Soft delete all replies
        await Comment.updateMany(
          { parent_id: commentId, is_deleted: false },
          { $set: { is_deleted: true } }
        );

        totalDeletedCount += replies.length; // Add count of deleted replies
      }
    }

    // Soft delete the comment itself
    await Comment.updateOne({ _id: commentId }, { $set: { is_deleted: true } });

    // Decrement video's comments_count by total deleted count
    await Video.updateOne(
      { _id: comment.video_id },
      { $inc: { comments_count: -totalDeletedCount } }
    );

    // If this is a reply, also decrement parent comment's replies_count
    if (comment.parent_id) {
      await Comment.updateOne(
        { _id: comment.parent_id },
        { $inc: { replies_count: -1 } }
      );
    }

    console.log(
      `Admin ${adminId} deleted comment ${commentId}. Reason: ${reason}`
    );

    return {
      message: "Comment deleted successfully",
      comment: {
        _id: comment._id,
        is_deleted: true,
      },
      deletedBy: adminId,
      deletedCount: totalDeletedCount,
      reason,
      deletedAt: new Date(),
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
          attributes: ["user_id", "username", "display_name", "avatar_url", "is_active"],
          required: false, // LEFT JOIN to include reports even if reporter is deleted
        },
      ],
    });

    // Load thêm thông tin comment nếu là báo cáo comment
    const Comment = require("../models/Comment_mongo");
    const reportsWithDetails = await Promise.all(
      rows.map(async (report) => {
        const reportData = report.toJSON();

        if (report.reported_type === "comment") {
          try {
            const comment = await Comment.findById(report.reported_id)
              .select("content user_id video_id createdAt is_deleted")
              .lean();

            if (comment) {
              // Lấy thông tin user của comment
              const commentUser = await User.findByPk(comment.user_id, {
                attributes: [
                  "user_id",
                  "username",
                  "display_name",
                  "avatar_url",
                ],
              });

              // Lấy thông tin video
              const video = await Video.findById(comment.video_id)
                .select("title caption")
                .lean();

              reportData.comment_content = comment.content;
              reportData.comment_user = commentUser
                ? commentUser.toJSON()
                : null;
              reportData.comment_deleted = comment.is_deleted;
              reportData.video_info = video
                ? { title: video.title, caption: video.caption }
                : null;
            }
          } catch (error) {
            console.error(
              `Error loading comment ${report.reported_id}:`,
              error
            );
          }
        } else if (report.reported_type === "video") {
          try {
            const video = await Video.findById(report.reported_id)
              .select("title caption user_id is_deleted")
              .lean();

            if (video) {
              reportData.video_info = video;
            }
          } catch (error) {
            console.error(`Error loading video ${report.reported_id}:`, error);
          }
        } else if (report.reported_type === "user") {
          try {
            const reportedUser = await User.findByPk(report.reported_id, {
              attributes: [
                "user_id",
                "username",
                "display_name",
                "avatar_url",
                "is_banned",
                "is_active",
              ],
            });

            if (reportedUser) {
              reportData.reported_user_info = reportedUser.toJSON();
            }
          } catch (error) {
            console.error(`Error loading user ${report.reported_id}:`, error);
          }
        }

        return reportData;
      })
    );

    return {
      reports: reportsWithDetails,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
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
      throw new Error(
        `Invalid status. Must be one of: ${validStatuses.join(", ")}`
      );
    }

    // Update report
    await report.update({
      status,
      reviewed_by: adminId,
      reviewed_at: new Date(),
    });

    // Thực hiện action nếu có
    if (action && status === "resolved") {
      if (action === "ban_user" && report.reported_type === "user") {
        await this.banUser(
          report.reported_id,
          adminId,
          `Report #${reportId}: ${report.reason}`
        );
      } else if (action === "delete_post" && report.reported_type === "video") {
        await this.deletePost(
          report.reported_id,
          adminId,
          `Report #${reportId}: ${report.reason}`
        );
      } else if (
        action === "delete_comment" &&
        report.reported_type === "comment"
      ) {
        await this.deleteComment(
          report.reported_id,
          adminId,
          `Report #${reportId}: ${report.reason}`
        );
      }
    }

    console.log(
      `Admin ${adminId} handled report ${reportId}. Status: ${status}, Action: ${
        action || "none"
      }`
    );

    return {
      message: "Report handled successfully",
      report: {
        report_id: report.report_id,
        status: report.status,
        reviewed_by: adminId,
        reviewed_at: report.reviewed_at,
      },
      action: action || "none",
    };
  },

  // GET /api/admin/chart - Dữ liệu biểu đồ
  async getChartData(range = "7d") {
    try {
      let daysAgo, groupFormat;

      // Xác định khoảng thời gian
      if (range === "24h") {
        daysAgo = 1;
        groupFormat = "hour";
      } else if (range === "1m") {
        daysAgo = 30;
        groupFormat = "day";
      } else {
        daysAgo = 7;
        groupFormat = "day";
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      // Lấy số lượng users mới theo ngày (exclude deleted accounts)
      const usersByDay = await User.findAll({
        where: {
          created_at: { [Op.gte]: startDate },
          is_active: true,
        },
        attributes: [
          [User.sequelize.fn("DATE", User.sequelize.col("created_at")), "date"],
          [User.sequelize.fn("COUNT", User.sequelize.col("user_id")), "count"],
        ],
        group: ["date"],
        order: [["date", "ASC"]],
        raw: true,
      });

      // Lấy số lượng videos mới theo ngày
      const videosByDay = await Video.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            is_deleted: false,
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      // Format dữ liệu cho frontend
      const chartData = [];
      const daysOfWeek = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

      for (let i = daysAgo - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        const userCount =
          usersByDay.find((u) => u.date === dateStr)?.count || 0;
        const videoCount =
          videosByDay.find((v) => v._id === dateStr)?.count || 0;

        let dayLabel;
        if (range === "7d") {
          dayLabel = daysOfWeek[date.getDay()];
        } else if (range === "24h") {
          dayLabel = `${date.getHours()}h`;
        } else {
          dayLabel = `${date.getDate()}/${date.getMonth() + 1}`;
        }

        chartData.push({
          day: dayLabel,
          users: parseInt(userCount),
          posts: parseInt(videoCount),
        });
      }

      return chartData;
    } catch (err) {
      console.error("GET CHART DATA ERROR:", err);
      throw new Error("Failed to fetch chart data");
    }
  },

  // GET /api/admin/posts/latest - Lấy bài đăng mới nhất
  async getLatestPosts(limit = 4) {
    try {
      const videos = await Video.find({ is_deleted: false })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select(
          "title description user_id createdAt views_count likes_count comments_count thumbnail_url"
        );

      // Lấy danh sách user_id
      const userIds = videos.map((v) => v.user_id).filter((id) => id);

      // Populate user data từ MySQL (exclude deleted accounts)
      const users = await User.findAll({
        where: { 
          user_id: { [Op.in]: userIds },
          is_active: true,
        },
        attributes: ["user_id", "username", "display_name", "avatar_url"],
      });

      // Tạo map để lookup nhanh
      const userMap = {};
      users.forEach((user) => {
        userMap[user.user_id] = user;
      });

      // Format dữ liệu
      const formattedPosts = videos.map((video) => {
        const now = new Date();
        const createdAt = new Date(video.createdAt);
        const diffMs = now - createdAt;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        let timeAgo;
        if (diffMins < 60) {
          timeAgo = `${diffMins} phút trước`;
        } else if (diffHours < 24) {
          timeAgo = `${diffHours} giờ trước`;
        } else {
          timeAgo = `${diffDays} ngày trước`;
        }

        const user = userMap[video.user_id];
        return {
          id: video._id,
          title: video.title || "Không có tiêu đề",
          author: user ? user.display_name || user.username : "Unknown User",
          date: timeAgo,
          views: video.views_count || 0,
        };
      });

      return formattedPosts;
    } catch (err) {
      console.error("GET LATEST POSTS ERROR:", err);
      throw new Error("Failed to fetch latest posts");
    }
  },

  // GET /api/admin/alerts - Lấy cảnh báo ưu tiên
  async getPriorityAlerts() {
    try {
      // Lấy reports có độ ưu tiên cao (pending và reviewing)
      const reports = await Report.findAll({
        where: {
          status: {
            [Op.in]: ["pending", "reviewing"],
          },
        },
        order: [["created_at", "DESC"]],
        limit: 10,
        include: [
          {
            model: User,
            as: "reporter",
            attributes: ["username", "display_name"],
          },
        ],
      });

      // Format dữ liệu
      const alerts = reports.map((report) => {
        const now = new Date();
        const createdAt = new Date(report.created_at);
        const diffMs = now - createdAt;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);

        let timeAgo;
        if (diffMins < 60) {
          timeAgo = `${diffMins} phút trước`;
        } else if (diffHours < 24) {
          timeAgo = `${diffHours} giờ trước`;
        } else {
          timeAgo = `${Math.floor(diffHours / 24)} ngày trước`;
        }

        let severity = "medium";
        let type = "report";
        let message = "";

        // Xác định mức độ nghiêm trọng dựa vào lý do
        const reason = (report.reason || "").toLowerCase();
        if (
          reason.includes("spam") ||
          reason.includes("inappropriate") ||
          reason.includes("violence")
        ) {
          severity = "high";
        }

        // Tạo message
        if (report.reported_type === "video") {
          message = `Báo cáo nội dung không phù hợp - Video #${report.reported_id}`;
        } else if (report.reported_type === "user") {
          message = `Báo cáo người dùng - User #${report.reported_id}`;
        } else {
          message = `Báo cáo ${report.reported_type} - ID #${report.reported_id}`;
        }

        return {
          id: report.report_id,
          type,
          message,
          time: timeAgo,
          severity,
          status: report.status,
        };
      });

      return alerts;
    } catch (err) {
      console.error("GET PRIORITY ALERTS ERROR:", err);
      throw new Error("Failed to fetch priority alerts");
    }
  },
};

module.exports = AdminService;
