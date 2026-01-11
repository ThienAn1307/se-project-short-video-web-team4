// MySQL Models (Sequelize)
const User = require("./User_mysql");
const Follow = require("./Follow_mysql");
const Block = require("./Block_mysql");
const Category = require("./Category_mysql");
const Notification = require("./Notification_mysql");
const Report = require("./Report_mysql");
const Admin = require("./Admin_mysql");

// MongoDB Models (Mongoose)
const Video = require("./Video_mongo");
const VideoAsset = require("./VideoAsset_mongo");
const Comment = require("./Comment_mongo");
const Like = require("./Like_mongo");
const Share = require("./Share_mongo");
const Hashtag = require("./Hashtag_mongo");
const Playlist = require("./Playlist_mongo");
const SearchHistory = require("./SearchHistory_mongo");
const WatchHistory = require("./WatchHistory_mongo");
const RefreshToken = require("./RefreshToken_mongo");

// Định nghĩa quan hệ MySQL (Sequelize Associations)
const setupAssociations = () => {
  // User - Follow relationships
  User.hasMany(Follow, { as: "followers", foreignKey: "following_id" });
  User.hasMany(Follow, { as: "following", foreignKey: "follower_id" });
  Follow.belongsTo(User, { as: "follower", foreignKey: "follower_id" });
  Follow.belongsTo(User, { as: "followedUser", foreignKey: "following_id" });

  // User - Block relationships
  User.hasMany(Block, { as: "blockedUsers", foreignKey: "blocker_id" });
  User.hasMany(Block, { as: "blockedBy", foreignKey: "blocked_id" });
  Block.belongsTo(User, { as: "blocker", foreignKey: "blocker_id" });
  Block.belongsTo(User, { as: "blockedUser", foreignKey: "blocked_id" });

  // User - Notification (Người nhận)
  User.hasMany(Notification, { foreignKey: "user_id" });
  Notification.belongsTo(User, { foreignKey: "user_id" });

  // User - Notification (Người gửi/Actor)
  User.hasMany(Notification, { as: "actions", foreignKey: "actor_id" });
  Notification.belongsTo(User, { as: "actor", foreignKey: "actor_id" });

  // User - Report
  User.hasMany(Report, { as: "reports", foreignKey: "reporter_id" });
  Report.belongsTo(User, { as: "reporter", foreignKey: "reporter_id" });

  // Admin - Report
  Admin.hasMany(Report, { as: "reviewedReports", foreignKey: "reviewed_by" });
  Report.belongsTo(Admin, { as: "reviewer", foreignKey: "reviewed_by" });
};

module.exports = {
  // MySQL Models
  User,
  Follow,
  Block,
  Category,
  Notification,
  Report,
  Admin,

  // MongoDB Models
  Video,
  VideoAsset,
  Comment,
  Like,
  Share,
  Hashtag,
  Playlist,
  SearchHistory,
  WatchHistory,
  RefreshToken,

  // Setup function
  setupAssociations,
};
