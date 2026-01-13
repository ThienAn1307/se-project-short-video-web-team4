const Video = require("../models/Video_mongo");
const User = require("../models/User_mysql");
const Block = require("../models/Block_mysql");
const SearchHistory = require("../models/SearchHistory_mongo");
const { Op } = require("sequelize");

const SearchService = {
    // Helper function to get list of blocked user IDs
    async getBlockedUserIds(userId) {
        if (!userId) return [];
        
        const blocks = await Block.findAll({
            where: {
                [Op.or]: [
                    { blocker_id: userId }, // Users I blocked
                    { blocked_id: userId },  // Users who blocked me
                ],
            },
            attributes: ['blocker_id', 'blocked_id'],
            raw: true,
        });
        
        const blockedIds = new Set();
        blocks.forEach(block => {
            if (block.blocker_id === userId) {
                blockedIds.add(block.blocked_id);
            } else {
                blockedIds.add(block.blocker_id);
            }
        });
        
        return Array.from(blockedIds);
    },
    // search across videos, users, and hashtags
    async unifiedSearch(query, userId = null, options = {}) {
        const {
            type = "all", // all, video, user, hashtag
            page = 1,
            limit = 10,
        } = options;

        const results = {
            videos: [],
            users: [],
            hashtags: [],
            total: 0,
        };

        // search videos
        if (type === "all" || type === "video") {
            const videoResults = await this.searchVideos(query, { page, limit, userId });
            results.videos = videoResults.videos;
            results.total += videoResults.total;
        }

        // search users
        if (type === "all" || type === "user") {
            const userResults = await this.searchUsers(query, { page, limit });
            results.users = userResults.users;
            results.total += userResults.total;
        }

        // search hashtags
        if (type === "all" || type === "hashtag") {
            const hashtagResults = await this.searchHashtags(query, { page, limit });
            results.hashtags = hashtagResults.hashtags;
            results.total += hashtagResults.total;
        }

        // save search history if user is logged in
        if (userId) {
            await this.saveSearchHistory(userId, query, results.total, type);
        }

        return results;
    },

    // search videos with ranking
    async searchVideos(query, options = {}) {
        const { page = 1, limit = 10, userId = null } = options;
        const skip = (page - 1) * limit;

        const filter = {
            is_deleted: false,
            privacy: "public", is_published: true,
            $or: [
                { title: { $regex: query, $options: "i" } },
                { description: { $regex: query, $options: "i" } },
                { hashtags: { $in: [new RegExp(query, "i")] } },
            ],
        };

        // Filter out videos from blocked users
        if (userId) {
            const blockedUserIds = await this.getBlockedUserIds(userId);
            if (blockedUserIds.length > 0) {
                filter.user_id = { $nin: blockedUserIds };
            }
        }

        // get videos with ranking
        let videos = await Video.find(filter)
            .sort(this.calculateRankingSort())
            .skip(skip)
            .limit(limit)
            .lean();

        if (videos.length > 0) {
            try {
                const userIds = [...new Set(videos.map(v => v.user_id).filter(id => id != null))];

                let userMap = {};
                if (userIds.length > 0) {
                    const users = await User.findAll({
                        where: {
                            user_id: { [Op.in]: userIds }
                        },
                        attributes: ['user_id', 'username', 'display_name', 'avatar_url', 'is_verified'],
                        raw: true 
                    });

                    users.forEach(u => {
                        userMap[u.user_id] = u;
                    });
                }

                const likedVideoIds = new Set();
                const followingUserIds = new Set();
                const savedVideoIds = new Set();

                if (userId) {
                    const Like = require("../models/Like_mongo");
                    const Playlist = require("../models/Playlist_mongo");
                    const Follow = require("../models/Follow_mysql");

                    const videoIds = videos.map((v) => v._id);

                    const userLikes = await Like.find({
                        user_id: parseInt(userId),
                        target_type: "video",
                        target_id: { $in: videoIds },
                    });
                    userLikes.forEach(like => likedVideoIds.add(like.target_id.toString()));

                    const authorIdsForFollow = [...new Set(videos.map((v) => v.user_id))];
                    if (authorIdsForFollow.length > 0) {
                        const userFollows = await Follow.findAll({
                            where: {
                                follower_id: userId,
                                following_id: authorIdsForFollow,
                            },
                            attributes: ["following_id"],
                            raw: true
                        });
                        userFollows.forEach(f => followingUserIds.add(f.following_id));
                    }

                    const userPlaylists = await Playlist.find({
                        user_id: parseInt(userId),
                    }).select("videos.video_id");
                    
                    userPlaylists.forEach((playlist) => {
                        playlist.videos.forEach((video) => {
                            savedVideoIds.add(video.video_id.toString());
                        });
                    });
                }

                videos = videos.map(video => {
                    const userInfo = userMap[video.user_id] || {};
                    
                    return {
                        ...video,
                        user: userInfo, 
                        is_liked: likedVideoIds.has(video._id.toString()),
                        is_following: followingUserIds.has(video.user_id),
                        is_saved: savedVideoIds.has(video._id.toString()),
                        author_avatar: userInfo.avatar_url,
                        author_name: userInfo.display_name || userInfo.username
                    };
                });

            } catch (err) {
                console.error("Error enriching video data in search:", err);
            }
        }

        const total = await Video.countDocuments(filter);

        return {
            videos,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    },

    // search users
    async searchUsers(query, options = {}) {
        const { page = 1, limit = 10 } = options;
        const offset = (page - 1) * limit;

        const { count, rows } = await User.findAndCountAll({
            where: {
                [Op.or]: [
                    { username: { [Op.like]: `%${query}%` } },
                    { display_name: { [Op.like]: `%${query}%` } },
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
            total: count,
            page,
            limit,
            pages: Math.ceil(count / limit),
        };
    },

    // search hashtags
    async searchHashtags(query, options = {}) {
        const { page = 1, limit = 10 } = options;

        // aggregate hashtags from videos
        const hashtags = await Video.aggregate([
            {
                $match: {
                    is_deleted: false,
                    privacy: "public", is_published: true,
                    hashtags: { $regex: query, $options: "i" },
                },
            },
            { $unwind: "$hashtags" },
            {
                $match: {
                    hashtags: { $regex: query, $options: "i" },
                },
            },
            {
                $group: {
                    _id: "$hashtags",
                    count: { $sum: 1 },
                    total_views: { $sum: "$views_count" },
                },
            },
            { $sort: { count: -1, total_views: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit },
        ]);

        const total = await Video.aggregate([
            {
                $match: {
                    is_deleted: false,
                    privacy: "public", is_published: true,
                    hashtags: { $regex: query, $options: "i" },
                },
            },
            { $unwind: "$hashtags" },
            {
                $match: {
                    hashtags: { $regex: query, $options: "i" },
                },
            },
            {
                $group: {
                    _id: "$hashtags",
                },
            },
            { $count: "total" },
        ]);

        const totalCount = total.length > 0 ? total[0].total : 0;

        return {
            hashtags: hashtags.map((h) => ({
                tag: h._id,
                count: h.count,
                total_views: h.total_views,
            })),
            total: totalCount,
            page,
            limit,
            pages: Math.ceil(totalCount / limit),
        };
    },

    // get trending videos with ranking algorithm
    async getTrendingVideos(options = {}) {
        const { limit = 20, category_id = null, userId = null } = options;

        const filter = {
            is_deleted: false,
            privacy: "public", is_published: true,
        };

        if (category_id) {
            filter.category_id = category_id;
        }

        // Filter out videos from blocked users
        if (userId) {
            const blockedUserIds = await this.getBlockedUserIds(userId);
            if (blockedUserIds.length > 0) {
                filter.user_id = { $nin: blockedUserIds };
            }
        }

        // calculate trending score based on:
        // recent views (last 7 days weighted higher)
        // engagement rate (likes + comments + shares)
        // recency (newer content gets boost)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const videos = await Video.aggregate([
            { $match: filter },
            {
                $addFields: {
                    // recency score (newer = higher)
                    recency_score: {
                        $divide: [
                            {
                                $subtract: [
                                    "$createdAt",
                                    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                                ],
                            },
                            30 * 24 * 60 * 60 * 1000,
                        ],
                    },
                    // engagement score (likes + comments + shares)
                    engagement_score: {
                        $add: [
                            { $multiply: ["$likes_count", 3] },
                            { $multiply: ["$comments_count", 2] },
                            "$shares_count",
                        ],
                    },
                    // trending score (views + engagement)
                    trending_score: {
                        $add: [
                            { $multiply: ["$views_count", 0.4] },
                            {
                                $multiply: [
                                    {
                                        $add: [
                                            { $multiply: ["$likes_count", 3] },
                                            { $multiply: ["$comments_count", 2] },
                                            "$shares_count",
                                        ],
                                    },
                                    0.4,
                                ],
                            },
                            {
                                $multiply: [
                                    {
                                        $divide: [
                                            {
                                                $subtract: [
                                                    "$createdAt",
                                                    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                                                ],
                                            },
                                            30 * 24 * 60 * 60 * 1000,
                                        ],
                                    },
                                    0.2,
                                ],
                            },
                        ],
                    },
                },
            },
            { $sort: { trending_score: -1 } },
            { $limit: limit },
        ]);

        // Enrich videos với is_liked, is_following, và is_saved
        if (videos.length > 0 && userId) {
            const Like = require("../models/Like_mongo");
            const Playlist = require("../models/Playlist_mongo");
            const Follow = require("../models/Follow_mysql");

            // Lấy tất cả video IDs
            const videoIds = videos.map((v) => v._id);

            // Batch check likes - lấy tất cả likes của user cho các videos này
            const userLikes = await Like.find({
                user_id: parseInt(userId),
                target_type: "video",
                target_id: { $in: videoIds },
            });
            const likedVideoIds = new Set(
                userLikes.map((like) => like.target_id.toString())
            );

            // Batch check follows
            const authorIdsForFollow = [
                ...new Set(videos.map((v) => v.user_id)),
            ];
            const userFollows = await Follow.findAll({
                where: {
                    follower_id: userId,
                    following_id: authorIdsForFollow,
                },
                attributes: ["following_id"],
            });
            const followingUserIds = new Set(userFollows.map((f) => f.following_id));

            // Batch check saved - lấy tất cả playlists của user và check video nào đã được save
            const userPlaylists = await Playlist.find({
                user_id: parseInt(userId),
            }).select("videos.video_id");

            const savedVideoIds = new Set();
            userPlaylists.forEach((playlist) => {
                playlist.videos.forEach((video) => {
                    savedVideoIds.add(video.video_id.toString());
                });
            });

            // Enrich mỗi video với is_liked, is_following, và is_saved
            const enrichedVideos = videos.map((video) => {
                return {
                    ...video,
                    is_liked: likedVideoIds.has(video._id.toString()),
                    is_following: followingUserIds.has(video.user_id),
                    is_saved: savedVideoIds.has(video._id.toString()),
                };
            });

            return enrichedVideos;
        }

        return videos;
    },

    // get personalized "For You" recommendations
    async getForYouVideos(userId, options = {}) {
        const { limit = 20 } = options;

        // mix of trending and recent videos
        // adjust it with user's watch history, likes, follows later
        const filter = {
            is_deleted: false,
            privacy: "public", is_published: true,
        };

        // Filter out videos from blocked users
        const blockedUserIds = await this.getBlockedUserIds(userId);
        if (blockedUserIds.length > 0) {
            filter.user_id = { $nin: blockedUserIds };
        }

        // for you = trending + recent
        const trending = await Video.find(filter)
            .sort({ views_count: -1, likes_count: -1 })
            .limit(Math.floor(limit / 2));

        const recent = await Video.find(filter)
            .sort({ createdAt: -1 })
            .limit(Math.ceil(limit / 2));

        // Combine and shuffle
        const combined = [...trending, ...recent];
        const shuffled = combined.sort(() => Math.random() - 0.5);
        const videos = shuffled.slice(0, limit);

        // Enrich videos với is_liked, is_following, và is_saved
        if (videos.length > 0 && userId) {
            const Like = require("../models/Like_mongo");
            const Playlist = require("../models/Playlist_mongo");
            const Follow = require("../models/Follow_mysql");

            // Lấy tất cả video IDs
            const videoIds = videos.map((v) => v._id);

            // Batch check likes - lấy tất cả likes của user cho các videos này
            const userLikes = await Like.find({
                user_id: parseInt(userId),
                target_type: "video",
                target_id: { $in: videoIds },
            });
            const likedVideoIds = new Set(
                userLikes.map((like) => like.target_id.toString())
            );

            // Batch check follows
            const authorIdsForFollow = [
                ...new Set(videos.map((v) => v.user_id)),
            ];
            const userFollows = await Follow.findAll({
                where: {
                    follower_id: userId,
                    following_id: authorIdsForFollow,
                },
                attributes: ["following_id"],
            });
            const followingUserIds = new Set(userFollows.map((f) => f.following_id));

            // Batch check saved - lấy tất cả playlists của user và check video nào đã được save
            const userPlaylists = await Playlist.find({
                user_id: parseInt(userId),
            }).select("videos.video_id");

            const savedVideoIds = new Set();
            userPlaylists.forEach((playlist) => {
                playlist.videos.forEach((video) => {
                    savedVideoIds.add(video.video_id.toString());
                });
            });

            // Enrich mỗi video với is_liked, is_following, và is_saved
            const enrichedVideos = videos.map((video) => {
                const videoObj = video.toObject ? video.toObject() : video;
                return {
                    ...videoObj,
                    is_liked: likedVideoIds.has(video._id.toString()),
                    is_following: followingUserIds.has(video.user_id),
                    is_saved: savedVideoIds.has(video._id.toString()),
                };
            });

            return enrichedVideos;
        }

        return videos;
    },

    // get videos from users that the current user is following
    async getFollowingVideos(userId, options = {}) {
        const { limit = 20, page = 1 } = options;
        const skip = (page - 1) * limit;

        // console.log(`🔍 getFollowingVideos called for userId: ${userId}, page: ${page}, limit: ${limit}`);

        // Import Follow model from MySQL
        const Follow = require("../models/Follow_mysql");

        // Get list of user IDs that current user is following
        const followingRecords = await Follow.findAll({
            where: { follower_id: userId },
            attributes: ["following_id"],
            raw: true,
        });

        // console.log(`📋 Following records found:`, followingRecords);

        const followingIds = followingRecords.map(f => f.following_id);

        // console.log(`👥 Following IDs:`, followingIds);
        if (followingIds.length === 0) {
            console.log(`⚠️ User ${userId} is not following anyone`);
            return [];
        }
        
        // Filter out blocked users from following list
        const blockedUserIds = await this.getBlockedUserIds(userId);
        const filteredFollowingIds = followingIds.filter(id => !blockedUserIds.includes(id));
        
        if (filteredFollowingIds.length === 0) {
            console.log(`⚠️ All followed users are blocked`);
            return [];
        }
        

        // Get videos from those users
        // Include both "public" and "followers" privacy since user is following
        const videos = await Video.find({
            user_id: { $in: filteredFollowingIds },
            is_deleted: false,
            privacy: { $in: ["public", "followers"] }, // Allow both public and followers-only
            is_published: true,
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // console.log(`🎥 Found ${videos.length} videos from following users`);

        // Enrich videos với is_liked, is_following, và is_saved
        if (videos.length > 0) {
            const Like = require("../models/Like_mongo");
            const Playlist = require("../models/Playlist_mongo");

            // Lấy tất cả video IDs
            const videoIds = videos.map((v) => v._id);

            // Batch check likes - lấy tất cả likes của user cho các videos này
            const userLikes = await Like.find({
                user_id: parseInt(userId),
                target_type: "video",
                target_id: { $in: videoIds },
            });
            const likedVideoIds = new Set(
                userLikes.map((like) => like.target_id.toString())
            );

            // Batch check follows - vì đây là following feed nên tất cả videos đều từ người mà user đang follow
            // Nhưng vẫn cần check để chắc chắn
            const authorIdsForFollow = [
                ...new Set(videos.map((v) => v.user_id)),
            ];
            const userFollows = await Follow.findAll({
                where: {
                    follower_id: userId,
                    following_id: authorIdsForFollow,
                },
                attributes: ["following_id"],
            });
            const followingUserIds = new Set(userFollows.map((f) => f.following_id));

            // Batch check saved - lấy tất cả playlists của user và check video nào đã được save
            const userPlaylists = await Playlist.find({
                user_id: parseInt(userId),
            }).select("videos.video_id");

            const savedVideoIds = new Set();
            userPlaylists.forEach((playlist) => {
                playlist.videos.forEach((video) => {
                    savedVideoIds.add(video.video_id.toString());
                });
            });

            // Enrich mỗi video với is_liked, is_following, và is_saved
            const enrichedVideos = videos.map((video) => {
                const videoObj = video.toObject ? video.toObject() : video;
                return {
                    ...videoObj,
                    is_liked: likedVideoIds.has(video._id.toString()),
                    is_following: followingUserIds.has(video.user_id),
                    is_saved: savedVideoIds.has(video._id.toString()),
                };
            });

            return enrichedVideos;
        }

        return videos;
    },

    // get videos from mutual friends (users who follow each other)
    async getFriendsVideos(userId, options = {}) {
        const { limit = 20, page = 1 } = options;
        const skip = (page - 1) * limit;

        // console.log(`🔍 getFriendsVideos called for userId: ${userId}, page: ${page}, limit: ${limit}`);

        // Import Follow model from MySQL
        const Follow = require("../models/Follow_mysql");

        // Get users that current user is following
        const following = await Follow.findAll({
            where: { follower_id: userId },
            attributes: ["following_id"],
            raw: true,
        });

        const followingIds = following.map(f => f.following_id);

        // console.log(`👥 User ${userId} is following:`, followingIds);

        if (followingIds.length === 0) {
            console.log(`⚠️ User ${userId} is not following anyone`);
            return [];
        }

        // Get users who also follow back (mutual friends)
        const mutualFriends = await Follow.findAll({
            where: {
                follower_id: followingIds,
                following_id: userId,
            },
            attributes: ["follower_id"],
            raw: true,
        });

        const friendIds = mutualFriends.map(f => f.follower_id);

        // console.log(`🤝 Mutual friends (who follow back):`, friendIds);

        if (friendIds.length === 0) {
            console.log(`⚠️ User ${userId} has no mutual friends`);
            return [];
        }
        
        // Filter out blocked users from friends list
        const blockedUserIds = await this.getBlockedUserIds(userId);
        const filteredFriendIds = friendIds.filter(id => !blockedUserIds.includes(id));
        
        if (filteredFriendIds.length === 0) {
            console.log(`⚠️ All friends are blocked`);
            return [];
        }
        

        // Get videos from mutual friends
        // Include both "public" and "followers" privacy since they are friends
        const videos = await Video.find({
            user_id: { $in: filteredFriendIds },
            is_deleted: false,
            privacy: { $in: ["public", "followers"] }, // Allow both public and followers-only
            is_published: true,
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // console.log(`🎥 Found ${videos.length} videos from friends`);

        // Enrich videos với is_liked, is_following, và is_saved
        if (videos.length > 0) {
            const Like = require("../models/Like_mongo");
            const Playlist = require("../models/Playlist_mongo");

            // Lấy tất cả video IDs
            const videoIds = videos.map((v) => v._id);

            // Batch check likes - lấy tất cả likes của user cho các videos này
            const userLikes = await Like.find({
                user_id: parseInt(userId),
                target_type: "video",
                target_id: { $in: videoIds },
            });
            const likedVideoIds = new Set(
                userLikes.map((like) => like.target_id.toString())
            );

            // Batch check follows
            const authorIdsForFollow = [
                ...new Set(videos.map((v) => v.user_id)),
            ];
            const userFollows = await Follow.findAll({
                where: {
                    follower_id: userId,
                    following_id: authorIdsForFollow,
                },
                attributes: ["following_id"],
            });
            const followingUserIds = new Set(userFollows.map((f) => f.following_id));

            // Batch check saved - lấy tất cả playlists của user và check video nào đã được save
            const userPlaylists = await Playlist.find({
                user_id: parseInt(userId),
            }).select("videos.video_id");

            const savedVideoIds = new Set();
            userPlaylists.forEach((playlist) => {
                playlist.videos.forEach((video) => {
                    savedVideoIds.add(video.video_id.toString());
                });
            });

            // Enrich mỗi video với is_liked, is_following, và is_saved
            const enrichedVideos = videos.map((video) => {
                const videoObj = video.toObject ? video.toObject() : video;
                return {
                    ...videoObj,
                    is_liked: likedVideoIds.has(video._id.toString()),
                    is_following: followingUserIds.has(video.user_id),
                    is_saved: savedVideoIds.has(video._id.toString()),
                };
            });

            return enrichedVideos;
        }

        return videos;
    },

    // save search history
    async saveSearchHistory(userId, query, resultsCount, searchType = "all") {
        const searchHistory = new SearchHistory({
            user_id: userId,
            search_query: query.trim(),
            search_type: searchType,
            results_count: resultsCount,
        });

        await searchHistory.save();
        return searchHistory;
    },

    // get search history for a user
    async getSearchHistory(userId, options = {}) {
        const { limit = 10, page = 1 } = options;
        const skip = (page - 1) * limit;

        // Get distinct search queries, ordered by most recent
        const history = await SearchHistory.aggregate([
            {
                $match: { user_id: userId }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                // Group by search_query to get unique queries with latest timestamp
                $group: {
                    _id: "$search_query",
                    lastSearched: { $first: "$createdAt" },
                    searchType: { $first: "$search_type" },
                    resultsCount: { $first: "$results_count" }
                }
            },
            {
                $sort: { lastSearched: -1 }
            },
            {
                $skip: skip
            },
            {
                $limit: limit
            },
            {
                $project: {
                    _id: 0,
                    query: "$_id",
                    lastSearched: 1,
                    searchType: 1,
                    resultsCount: 1
                }
            }
        ]);

        // Get total count of distinct queries
        const totalCount = await SearchHistory.distinct("search_query", { user_id: userId });

        return {
            history,
            total: totalCount.length,
            page,
            limit,
            pages: Math.ceil(totalCount.length / limit)
        };
    },

    // delete specific search history item
    async deleteSearchHistory(userId, query) {
        await SearchHistory.deleteMany({
            user_id: userId,
            search_query: query
        });
        return { success: true };
    },

    // clear all search history for a user
    async clearSearchHistory(userId) {
        await SearchHistory.deleteMany({ user_id: userId });
        return { success: true };
    },

    // calculate ranking sort object
    calculateRankingSort() {
        // sort by relevance (views, engagement) and recency
        return {
            views_count: -1,
            likes_count: -1,
            createdAt: -1,
        };
    },

    // search users for @mention autocomplete
    async searchUsersForMention(query, limit = 10) {
        const { Op } = require("sequelize");
        const User = require("../models/User_mysql");

        const users = await User.findAll({
            where: {
                [Op.or]: [
                    { username: { [Op.like]: `%${query}%` } },
                    { display_name: { [Op.like]: `%${query}%` } },
                ],
                is_active: true,
            },
            attributes: ["user_id", "username", "display_name", "avatar_url", "is_verified"],
            limit,
            order: [["follower_count", "DESC"]],
        });

        return users.map(user => ({
            user_id: user.user_id,
            username: user.username,
            display_name: user.display_name || user.username,
            avatar_url: user.avatar_url,
            is_verified: user.is_verified || false
        }));
    },
};

module.exports = SearchService;
