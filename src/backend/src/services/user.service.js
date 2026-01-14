const User = require("../models/User_mysql");
const Video = require("../models/Video_mongo");
const Follow = require("../models/Follow_mysql");
const Block = require("../models/Block_mysql");
const Like = require("../models/Like_mongo");
const WatchHistory = require("../models/WatchHistory_mongo");
const mongoose = require("mongoose");
const { Op } = require("sequelize");
const NotificationService = require("./notification.service");

const UserService = {
  // Thêm/Cập nhật lịch sử xem
  async updateWatchHistory(userId, videoId, duration = 0, percentage = 0) {
    if (!userId || !videoId) throw new Error("Missing userId or videoId");

    // Tìm xem đã có lịch sử chưa
    let history = await WatchHistory.findOne({
      user_id: parseInt(userId),
      video_id: videoId,
    });

    const isCompleted = percentage >= 90; // Coi như xem xong nếu > 90%

    if (history) {
      // Update
      history.watch_duration = duration;
      history.watch_percentage = percentage;
      if (isCompleted) history.is_completed = true;
      // Cập nhật thời gian xem mới nhất (updatedAt sẽ tự đổi)
      await history.save();
    } else {
      // Create new
      history = await WatchHistory.create({
        user_id: parseInt(userId),
        video_id: videoId,
        watch_duration: duration,
        watch_percentage: percentage,
        is_completed: isCompleted,
      });
    }
    return history;
  },

  // Lấy danh sách video đã xem
  async getWatchHistory(userId, { page = 1, limit = 20 }) {
    const skip = (page - 1) * limit;

    // Lấy list history sorted theo mới nhất
    const histories = await WatchHistory.find({ user_id: parseInt(userId) })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "video_id",
        select:
          "title thumbnail_url video_url duration user_id views_count likes_count", // Chọn các trường cần hiển thị
        match: { is_deleted: false }, // Chỉ lấy video chưa xóa
      });

    // Filter bỏ các history mà video bị null (do video bị xóa hoặc private k xem dc)
    const validHistories = histories.filter((h) => h.video_id);

    // Format lại data trả về giống cấu trúc video card
    const videos = validHistories.map((h) => {
      const video = h.video_id.toObject ? h.video_id.toObject() : h.video_id;
      return {
        ...video,
        // Kèm thêm thông tin xem đến đâu nếu cần hiển thị thanh tiến trình
        watch_progress: {
          percentage: h.watch_percentage,
          duration: h.watch_duration,
          watched_at: h.updatedAt,
        },
      };
    });

    const total = await WatchHistory.countDocuments({
      user_id: parseInt(userId),
    });

    return {
      videos,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    };
  },

  // Lấy thông tin user theo ID hoặc username
  async getUserById(userIdOrUsername) {
    let user;

    // Thử parse thành số - nếu thành công thì là ID
    const numericId = parseInt(userIdOrUsername);

    if (
      !isNaN(numericId) &&
      numericId.toString() === userIdOrUsername.toString()
    ) {
      // Là numeric ID
      user = await User.findByPk(numericId, {
        attributes: {
          exclude: ["password_hash"], // Không trả về password
        },
      });
    } else {
      // Là username
      user = await User.findOne({
        where: { username: userIdOrUsername },
        attributes: {
          exclude: ["password_hash"],
        },
      });
    }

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
      "email",
      "full_name",
      "phone_number",
      "birth_date",
      "gender",
      "address",
      "city",
      "nationality",
      "website",
    ];

    const sanitizedUpdate = {};
    for (const field of allowedFields) {
      if (updateData.hasOwnProperty(field)) {
        // Xử lý đặc biệt cho birth_date - chuyển giá trị rỗng thành null
        if (field === "birth_date") {
          if (
            updateData[field] === "" ||
            updateData[field] === null ||
            updateData[field] === undefined
          ) {
            sanitizedUpdate[field] = null;
          } else {
            sanitizedUpdate[field] = updateData[field];
          }
        }
        // Các field khác - chỉ thêm nếu có giá trị
        else if (
          updateData[field] !== undefined &&
          updateData[field] !== null
        ) {
          // Chuyển chuỗi rỗng thành null cho các field có thể null
          if (
            updateData[field] === "" &&
            [
              "phone_number",
              "address",
              "city",
              "nationality",
              "website",
              "full_name",
            ].includes(field)
          ) {
            sanitizedUpdate[field] = null;
          } else {
            sanitizedUpdate[field] = updateData[field];
          }
        }
      }
    }

    // Validate email nếu có cập nhật và email không rỗng
    if (sanitizedUpdate.email && sanitizedUpdate.email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(sanitizedUpdate.email)) {
        throw new Error("Invalid email format");
      }

      // Check email đã tồn tại chưa (chỉ khi email khác với email hiện tại)
      if (sanitizedUpdate.email !== user.email) {
        const existingUser = await User.findOne({
          where: {
            email: sanitizedUpdate.email,
            user_id: { [Op.ne]: userId },
          },
        });

        if (existingUser) {
          throw new Error("Email already in use");
        }
      }
    }

    // Remove email from update if it's empty (keep current email)
    if (
      sanitizedUpdate.hasOwnProperty("email") &&
      (!sanitizedUpdate.email || sanitizedUpdate.email.trim() === "")
    ) {
      delete sanitizedUpdate.email;
    }

    await user.update(sanitizedUpdate);

    // Trả về user mới không có password
    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ["password_hash"] },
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
          { display_name: { [Op.like]: `%${keyword}%` } },
        ],
        is_active: true,
      },
      attributes: { exclude: ["password_hash"] },
      limit,
      offset,
      order: [["follower_count", "DESC"]],
    });

    return {
      users: rows,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
    };
  },

  // Lấy danh sách video của user
  async getUserVideos(
    userIdOrUsername,
    { page = 1, limit = 10, viewerId = null }
  ) {
    // Kiểm tra user có tồn tại không và lấy numeric ID
    const user = await this.getUserById(userIdOrUsername);
    if (!user) {
      throw new Error("User not found");
    }
    const userId = user.user_id;

    // Check if the profile owner has a private account
    if (user.is_private) {
      const isOwnProfile = viewerId && parseInt(viewerId) === parseInt(userId);

      if (!isOwnProfile) {
        // Check if viewer is following
        if (!viewerId) {
          // Not logged in - cannot view private account's videos
          return {
            videos: [],
            page,
            limit,
            total: 0,
            pages: 0,
          };
        }

        const isFollowing = await Follow.findOne({
          where: {
            follower_id: parseInt(viewerId),
            following_id: parseInt(userId),
          },
        });

        if (!isFollowing) {
          // Not following - cannot view private account's videos
          return {
            videos: [],
            page,
            limit,
            total: 0,
            pages: 0,
          };
        }
      }
    }

    const skip = (page - 1) * limit;

    // Build query filter based on privacy
    const filter = {
      user_id: parseInt(userId),
      is_deleted: false,
    };

    // Check relationship and apply privacy filter
    if (viewerId && parseInt(viewerId) === parseInt(userId)) {
      // Viewing own profile - show all videos (including unpublished/scheduled)
    } else {
      // Viewing another user's profile - only show published videos
      filter.is_published = true;

      if (viewerId) {
        // Logged in - check if following
        const isFollowing = await Follow.findOne({
          where: {
            follower_id: parseInt(viewerId),
            following_id: parseInt(userId),
          },
        });

        if (isFollowing) {
          filter.$or = [{ privacy: "public" }, { privacy: "followers" }];
        } else {
          filter.privacy = "public";
        }
      } else {
        // Not logged in - only public videos
        filter.privacy = "public";
      }
    }

    const videos = await Video.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Video.countDocuments(filter);

    // Enrich với is_liked và is_saved nếu có viewerId
    let enrichedVideos = videos;
    if (viewerId) {
      const Like = require("../models/Like_mongo");
      const Playlist = require("../models/Playlist_mongo");

      const videoIds = videos.map((v) => v._id);

      // Batch check likes
      const userLikes = await Like.find({
        user_id: parseInt(viewerId),
        target_type: "video",
        target_id: { $in: videoIds },
      });
      const likedVideoIds = new Set(
        userLikes.map((like) => like.target_id.toString())
      );

      // Batch check saved
      const userPlaylists = await Playlist.find({
        user_id: parseInt(viewerId),
      }).select("videos.video_id");

      const savedVideoIds = new Set();
      userPlaylists.forEach((playlist) => {
        playlist.videos.forEach((video) => {
          savedVideoIds.add(video.video_id.toString());
        });
      });

      // Count saves for each video (reuse videoIds from line 229)
      const saveCounts = await Playlist.aggregate([
        { $unwind: "$videos" },
        { $match: { "videos.video_id": { $in: videoIds } } },
        { $group: { _id: "$videos.video_id", count: { $sum: 1 } } },
      ]);
      const saveCountMap = {};
      saveCounts.forEach((item) => {
        saveCountMap[item._id.toString()] = item.count;
      });

      enrichedVideos = videos.map((video) => {
        const videoObj = video.toObject ? video.toObject() : video;
        return {
          ...videoObj,
          is_liked: likedVideoIds.has(video._id.toString()),
          is_saved: savedVideoIds.has(video._id.toString()),
          saves_count: saveCountMap[video._id.toString()] || 0,
        };
      });
    }

    return {
      videos: enrichedVideos,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    };
  },

  // Lấy danh sách followers của user
  async getUserFollowers(userIdOrUsername, { page = 1, limit = 20 }) {
    // Kiểm tra user có tồn tại không và lấy numeric ID
    const user = await this.getUserById(userIdOrUsername);
    if (!user) {
      throw new Error("User not found");
    }
    const userId = user.user_id;

    const offset = (page - 1) * limit;

    // Lấy danh sách follower_id từ bảng follows
    const { count, rows } = await Follow.findAndCountAll({
      where: { following_id: userId },
      limit,
      offset,
      order: [["created_at", "DESC"]],
    });

    // Lấy thông tin chi tiết của các followers
    const followerIds = rows.map((f) => f.follower_id);
    const followers = await User.findAll({
      where: { user_id: followerIds },
      attributes: { exclude: ["password_hash"] },
    });

    return {
      followers,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
    };
  },

  // Lấy danh sách following của user
  async getUserFollowing(userIdOrUsername, { page = 1, limit = 20 }) {
    // Kiểm tra user có tồn tại không và lấy numeric ID
    const user = await this.getUserById(userIdOrUsername);
    if (!user) {
      throw new Error("User not found");
    }
    const userId = user.user_id;

    const offset = (page - 1) * limit;

    // Lấy danh sách following_id từ bảng follows
    const { count, rows } = await Follow.findAndCountAll({
      where: { follower_id: userId },
      limit,
      offset,
      order: [["created_at", "DESC"]],
    });

    // Lấy thông tin chi tiết của các following users
    const followingIds = rows.map((f) => f.following_id);
    const following = await User.findAll({
      where: { user_id: followingIds },
      attributes: { exclude: ["password_hash"] },
    });

    return {
      following,
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit),
    };
  },

  // Lấy danh sách videos mà user đã like
  async getUserLikedVideos(userIdOrUsername, { page = 1, limit = 20 }) {
    // Kiểm tra user có tồn tại không và lấy numeric ID
    const user = await this.getUserById(userIdOrUsername);
    if (!user) {
      throw new Error("User not found");
    }
    const userId = user.user_id;

    const skip = (page - 1) * limit;

    // Lấy danh sách video IDs mà user đã like (từ MongoDB)
    const likes = await Like.find({
      user_id: parseInt(userId),
      target_type: "video",
    })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    const videoIds = likes.map((like) => like.target_id);

    // Lấy thông tin chi tiết của các videos
    // Only show videos that are not deleted and respect privacy
    const videos = await Video.find({
      _id: { $in: videoIds },
      is_deleted: false,
      $or: [
        { privacy: "public" },
        { user_id: parseInt(userId) }, // Own videos
      ],
    });

    // Sắp xếp videos theo thứ tự like (giữ nguyên thứ tự của likes)
    const videosMap = {};
    videos.forEach((video) => {
      videosMap[video._id.toString()] = video;
    });

    const sortedVideos = videoIds
      .map((id) => videosMap[id.toString()])
      .filter((v) => v); // Loại bỏ videos không tồn tại

    // Fetch user info for each video owner
    const userIds = [...new Set(sortedVideos.map((v) => v.user_id))];
    const videoOwners = await User.findAll({
      where: { user_id: userIds },
      attributes: [
        "user_id",
        "username",
        "display_name",
        "avatar_url",
        "is_verified",
      ],
    });

    // Create a map for quick lookup
    const userMap = {};
    videoOwners.forEach((owner) => {
      userMap[owner.user_id] = {
        user_id: owner.user_id,
        username: owner.username,
        display_name: owner.display_name,
        avatar_url: owner.avatar_url,
        is_verified: owner.is_verified,
      };
    });

    // Batch check saved - lấy tất cả playlists của user
    const Playlist = require("../models/Playlist_mongo");

    const userPlaylists = await Playlist.find({
      user_id: parseInt(userId),
    }).select("videos.video_id");

    const savedVideoIds = new Set();
    userPlaylists.forEach((playlist) => {
      playlist.videos.forEach((video) => {
        savedVideoIds.add(video.video_id.toString());
      });
    });

    const visibleVideoIds = sortedVideos.map((v) => v._id);

    const saveCounts = await Playlist.aggregate([
      { $unwind: "$videos" },
      { $match: { "videos.video_id": { $in: visibleVideoIds } } }, // Dùng biến mới
      { $group: { _id: "$videos.video_id", count: { $sum: 1 } } },
    ]);
    const saveCountMap = {};
    saveCounts.forEach((item) => {
      saveCountMap[item._id.toString()] = item.count;
    });

    // Thêm is_liked và is_saved flag cho mỗi video
    const enrichedVideos = sortedVideos.map((video) => {
      const videoObj = video.toObject ? video.toObject() : video;
      const videoOwner = userMap[video.user_id] || null;

      return {
        ...videoObj,
        is_liked: true, // User đã like video này
        is_saved: savedVideoIds.has(video._id.toString()),
        saves_count: saveCountMap[video._id.toString()] || 0,
        // Add user info for the video owner
        user_info: videoOwner,
      };
    });

    // Đếm tổng số likes
    const total = await Like.countDocuments({
      user_id: parseInt(userId),
      target_type: "video",
    });

    return {
      videos: enrichedVideos,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    };
  },

  // Lấy danh sách videos mà user đã save vào playlists
  async getUserSavedVideos(userIdOrUsername, { page = 1, limit = 50 }) {
    // Kiểm tra user có tồn tại không và lấy numeric ID
    const user = await this.getUserById(userIdOrUsername);
    if (!user) {
      throw new Error("User not found");
    }
    const userId = user.user_id;

    const Playlist = require("../models/Playlist_mongo");
    const Video = require("../models/Video_mongo");

    // Lấy tất cả playlists của user
    const userPlaylists = await Playlist.find({
      user_id: parseInt(userId),
    }).select("videos");

    // Tập hợp tất cả video IDs từ các playlists
    const videoIdsSet = new Set();
    const videoAddedAtMap = new Map(); // Track when video was added

    userPlaylists.forEach((playlist) => {
      playlist.videos.forEach((video) => {
        const videoIdStr = video.video_id.toString();
        videoIdsSet.add(videoIdStr);
        // Keep the earliest added_at time
        if (
          !videoAddedAtMap.has(videoIdStr) ||
          video.added_at < videoAddedAtMap.get(videoIdStr)
        ) {
          videoAddedAtMap.set(videoIdStr, video.added_at);
        }
      });
    });

    const allVideoIds = Array.from(videoIdsSet);

    // Pagination
    const skip = (page - 1) * limit;
    const total = allVideoIds.length;

    // Sort by added_at (most recent first) and paginate
    const sortedVideoIds = allVideoIds
      .sort((a, b) => {
        const dateA = videoAddedAtMap.get(a);
        const dateB = videoAddedAtMap.get(b);
        return dateB - dateA;
      })
      .slice(skip, skip + limit);

    // Fetch video details
    const videos = await Video.find({
      _id: { $in: sortedVideoIds.map((id) => new mongoose.Types.ObjectId(id)) },
      is_deleted: false,
      $or: [
        { privacy: "public" },
        { user_id: parseInt(userId) }, // Own videos
      ],
    });

    // Create map for quick lookup
    const videosMap = {};
    videos.forEach((video) => {
      videosMap[video._id.toString()] = video;
    });

    // Sort videos according to sortedVideoIds order
    const sortedVideos = sortedVideoIds
      .map((id) => videosMap[id])
      .filter((v) => v);

    // Fetch user info for each video owner
    const userIds = [...new Set(sortedVideos.map((v) => v.user_id))];
    const videoOwners = await User.findAll({
      where: { user_id: userIds },
      attributes: [
        "user_id",
        "username",
        "display_name",
        "avatar_url",
        "is_verified",
      ],
    });

    const userMap = {};
    videoOwners.forEach((owner) => {
      userMap[owner.user_id] = {
        user_id: owner.user_id,
        username: owner.username,
        display_name: owner.display_name,
        avatar_url: owner.avatar_url,
        is_verified: owner.is_verified,
      };
    });

    // Check liked status
    const Like = require("../models/Like_mongo");
    const likedVideos = await Like.find({
      user_id: parseInt(userId),
      target_type: "video",
      target_id: { $in: sortedVideos.map((v) => v._id) },
    }).select("target_id");

    const likedVideoIds = new Set(
      likedVideos.map((like) => like.target_id.toString())
    );

    // Count saves for each video
    const videoIds = sortedVideos.map((v) => v._id);
    const saveCounts = await Playlist.aggregate([
      { $unwind: "$videos" },
      { $match: { "videos.video_id": { $in: videoIds } } },
      { $group: { _id: "$videos.video_id", count: { $sum: 1 } } },
    ]);
    const saveCountMap = {};
    saveCounts.forEach((item) => {
      saveCountMap[item._id.toString()] = item.count;
    });

    // Enrich videos
    const enrichedVideos = sortedVideos.map((video) => {
      const videoObj = video.toObject ? video.toObject() : video;
      const videoOwner = userMap[video.user_id] || null;

      return {
        ...videoObj,
        is_liked: likedVideoIds.has(video._id.toString()),
        is_saved: true, // All videos here are saved
        saves_count: saveCountMap[video._id.toString()] || 0,
        user_info: videoOwner,
      };
    });

    return {
      videos: enrichedVideos,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    };
  },

  // Follow hoặc Unfollow một user
  async followUser(currentUserId, targetUserId, app) {
    // 1. Kiểm tra xem User đích có tồn tại không
    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      throw new Error("Người dùng không tồn tại");
    }

    // 2. Kiểm tra xem đã follow chưa
    const existingFollow = await Follow.findOne({
      where: {
        follower_id: currentUserId,
        following_id: targetUserId,
      },
    });

    if (existingFollow) {
      // 3a. Nếu đã follow rồi -> Xóa đi (Unfollow)
      await existingFollow.destroy();
      
      // Giảm follower_count và following_count
      await User.decrement("following_count", {
        where: { user_id: currentUserId },
      });
      await User.decrement("follower_count", {
        where: { user_id: targetUserId },
      });
      
      return { isFollowing: false };
    } else {
      // 3b. Nếu chưa follow -> Tạo mới (Follow)
      await Follow.create({
        follower_id: currentUserId,
        following_id: targetUserId,
      });

      // Tăng follower_count và following_count
      await User.increment("following_count", {
        where: { user_id: currentUserId },
      });
      await User.increment("follower_count", {
        where: { user_id: targetUserId },
      });

      //trigger follow
      try {
        await NotificationService.notifyNewFollower(
          targetUserId,
          currentUserId,
          app
        );
      } catch (error) {
        console.error("Notification Error:", error.message);
      }
      return { isFollowing: true };
    }
  },

  // Check follow status
  async checkFollowStatus(currentUserId, targetUserId) {
    const existingFollow = await Follow.findOne({
      where: {
        follower_id: currentUserId,
        following_id: targetUserId,
      },
    });

    return !!existingFollow; // Returns true if following, false otherwise
  },

  // Block hoặc Unblock một user
  async blockUser(currentUserId, targetUserId) {
    // 1. Kiểm tra xem User đích có tồn tại không
    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      throw new Error("Người dùng không tồn tại");
    }

    // 2. Kiểm tra xem đã block chưa
    const existingBlock = await Block.findOne({
      where: {
        blocker_id: currentUserId,
        blocked_id: targetUserId,
      },
    });

    if (existingBlock) {
      // 3a. Nếu đã block rồi -> Xóa đi (Unblock)
      await existingBlock.destroy();
      return { isBlocked: false };
    } else {
      // 3b. Nếu chưa block -> Tạo mới (Block)
      await Block.create({
        blocker_id: currentUserId,
        blocked_id: targetUserId,
      });

      // Khi block, kiểm tra và xóa follow relationships nếu có
      // Kiểm tra trước khi xóa để cập nhật counts chính xác
      const currentUserFollowedTarget = await Follow.findOne({
        where: { follower_id: currentUserId, following_id: targetUserId },
      });
      
      const targetUserFollowedCurrent = await Follow.findOne({
        where: { follower_id: targetUserId, following_id: currentUserId },
      });

      // Xóa follow relationships
      await Follow.destroy({
        where: {
          [Op.or]: [
            { follower_id: currentUserId, following_id: targetUserId },
            { follower_id: targetUserId, following_id: currentUserId },
          ],
        },
      });

      // Cập nhật follower/following counts
      // Nếu currentUser đã follow targetUser -> giảm counts
      if (currentUserFollowedTarget) {
        await User.decrement("following_count", {
          where: { user_id: currentUserId },
        });
        await User.decrement("follower_count", {
          where: { user_id: targetUserId },
        });
      }

      // Nếu targetUser đã follow currentUser -> giảm counts
      if (targetUserFollowedCurrent) {
        await User.decrement("following_count", {
          where: { user_id: targetUserId },
        });
        await User.decrement("follower_count", {
          where: { user_id: currentUserId },
        });
      }

      return { isBlocked: true };
    }
  },

  // Check block status
  async checkBlockStatus(currentUserId, targetUserId) {
    const existingBlock = await Block.findOne({
      where: {
        blocker_id: currentUserId,
        blocked_id: targetUserId,
      },
    });

    return !!existingBlock; // Returns true if blocked, false otherwise
  },
};

module.exports = UserService;
