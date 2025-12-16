# 🗄️ DATABASE MIGRATION & SEEDING GUIDE

## 📋 MỤC LỤC

1. [Giới thiệu](#giới-thiệu)
2. [Cài đặt](#cài-đặt)
3. [Cấu trúc Database](#cấu-trúc-database)
4. [Migration Commands](#migration-commands)
5. [Seeding Commands](#seeding-commands)
6. [Tùy chỉnh Sample Data](#tùy-chỉnh-sample-data)
7. [Hướng dẫn cho Team](#hướng-dẫn-cho-team)
8. [Troubleshooting](#troubleshooting)

---

## 📖 GIỚI THIỆU

Dự án sử dụng **Hybrid Database Architecture**:

- **MySQL** (Sequelize): User, Category, Follow, Notification, Report, Admin
- **MongoDB** (Mongoose): Video, Comment, Like, Share, Hashtag, Playlist, History

**Migration & Seeding** giúp:

- ✅ Đồng bộ cấu trúc database giữa các thành viên
- ✅ Tạo sample data để test
- ✅ Version control cho database schema
- ✅ Dễ dàng reset và rebuild database

---

## 🛠️ CÀI ĐẶT

### 1. Cài Dependencies

```bash
cd src/backend
npm install
```

Packages quan trọng:

- `sequelize-cli`: CLI tool cho migrations
- `sequelize`: MySQL ORM
- `mongoose`: MongoDB ODM

### 2. Kiểm tra File .env

Đảm bảo file `.env` có đầy đủ config:

```env
# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=short_video_db

# MongoDB Database
MONGO_URI=mongodb://localhost:27017/short_video_db
```

### 3. Chuẩn bị Database

**MySQL:**

```bash
# Đăng nhập MySQL
mysql -u root -p

# Tạo database
CREATE DATABASE short_video_db;
```

**MongoDB:**

```bash
# Khởi động MongoDB service
net start MongoDB

# Hoặc nếu dùng Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## 📊 CẤU TRÚC DATABASE

### MySQL Tables (6 tables)

```
users
├── user_id (PK)
├── username (UNIQUE)
├── email (UNIQUE)
├── password_hash
├── type (local/google)
├── display_name
├── bio
├── avatar_url
├── is_verified
├── is_active
├── follower_count
└── following_count

categories
├── category_id (PK)
├── name (UNIQUE)
├── description
├── icon_url
└── is_active

follows
├── follow_id (PK)
├── follower_id (FK -> users)
├── following_id (FK -> users)
└── UNIQUE(follower_id, following_id)

notifications
├── notification_id (PK)
├── user_id (FK -> users)
├── type (like/comment/follow/mention/system)
├── content
├── related_id
└── is_read

reports
├── report_id (PK)
├── reporter_id (FK -> users)
├── reported_type (video/comment/user)
├── reported_id
├── reason
├── description
└── status

admins
├── admin_id (PK)
├── user_id (FK -> users, UNIQUE)
├── role (super_admin/admin/moderator)
└── permissions (JSON)
```

### MongoDB Collections (8+ collections)

```
videos
├── _id
├── user_id (Number, reference to MySQL users)
├── category_id (Number, reference to MySQL categories)
├── title
├── description
├── video_url
├── thumbnail_url
├── duration
├── views_count
├── likes_count
├── comments_count
├── shares_count
├── hashtags (Array)
└── is_public

comments
├── _id
├── video_id (ObjectId)
├── user_id (Number)
├── content
├── parent_comment_id (ObjectId, nullable)
└── likes_count

likes
├── _id
├── video_id (ObjectId)
├── user_id (Number)
└── created_at

hashtags
├── _id
├── name (unique)
├── video_count
└── views_count

... và các collections khác
```

---

## 🔄 MIGRATION COMMANDS

### Chạy Migrations (Tạo tables)

```bash
# Chạy tất cả migrations
npm run db:migrate

# Hoặc dùng sequelize-cli trực tiếp
npx sequelize-cli db:migrate
```

**Output mong đợi:**

```
== 20241209000001-create-users: migrating =======
== 20241209000001-create-users: migrated (0.123s)
== 20241209000002-create-categories: migrating =======
== 20241209000002-create-categories: migrated (0.089s)
...
✅ All migrations completed
```

### Undo Migration

```bash
# Undo migration cuối cùng
npm run db:migrate:undo

# Undo tất cả migrations
npm run db:migrate:undo:all
```

### Kiểm tra Migration Status

```bash
npx sequelize-cli db:migrate:status
```

---

## 🌱 SEEDING COMMANDS

### Seed MySQL Data

```bash
# Seed tất cả MySQL seeders
npm run db:seed

# Hoặc
npx sequelize-cli db:seed:all
```

**Sample data được tạo:**

- 5 demo users (admin, john_doe, jane_smith, mike_wilson, sarah_lee)
- 12 categories (Gaming, Music, Dance, Comedy, Food, Travel, etc.)
- 8 follow relationships

**Default accounts:**

```
Username: admin
Password: Admin123

Username: john_doe
Password: John123

Username: jane_smith
Password: Jane123
```

### Seed MongoDB Data

```bash
# Seed MongoDB collections
npm run db:seed:mongo
```

**Sample data được tạo:**

- 5 demo videos
- 6 comments
- 10 likes
- 8 hashtags

### Undo Seeds

```bash
# Xóa tất cả seeded data (MySQL)
npm run db:seed:undo
```

### ❓ Dữ liệu trong Database sau khi Seed

**CÂU HỎI:** Sau khi chạy `npm run db:setup`, database có chứa dữ liệu giống như trong các file seeders không?

**TRẢ LỜI:** ✅ **ĐÚNG VẬY!**

Sau khi chạy migrations và seeders thành công, database của bạn sẽ chứa **CHÍNH XÁC** những dữ liệu được định nghĩa trong các file seeders:

**MySQL Database sẽ có:**

- **5 users** từ file `20241209000001-demo-users.js`:

  - admin (password: Admin123)
  - john_doe (password: John123)
  - jane_smith (password: Jane123)
  - mike_wilson (password: Mike123)
  - sarah_lee (password: Sarah123)

- **12 categories** từ file `20241209000002-demo-categories.js`:

  - Gaming 🎮, Music 🎵, Dance 💃, Comedy 😂, Food 🍔, Travel ✈️, Education 📚, Sports ⚽, Beauty 💄, Technology 💻, Art 🎨, Pets 🐶

- **8 follow relationships** từ file `20241209000003-demo-follows.js`:
  - john_doe follows admin
  - jane_smith follows admin
  - mike_wilson follows john_doe
  - sarah_lee follows jane_smith
  - admin follows john_doe
  - john_doe follows jane_smith
  - jane_smith follows mike_wilson
  - mike_wilson follows sarah_lee

**MongoDB Database sẽ có:**
Từ file `mongodb-seeder.js`:

- **5 videos** với thông tin chi tiết (title, description, duration, views, likes, comments count)
- **6 comments** thuộc các video
- **10 likes** từ các users cho videos
- **8 hashtags** trending (#fyp, #viral, #trending, #comedy, #music, #dance, #gaming, #food)

**Kiểm tra dữ liệu:**

```bash
# Kiểm tra MySQL
mysql -u root -p
USE short_video_db;
SELECT COUNT(*) FROM users;      # Kết quả: 5
SELECT COUNT(*) FROM categories; # Kết quả: 12
SELECT COUNT(*) FROM follows;    # Kết quả: 8

# Kiểm tra MongoDB
mongosh
use short_video_db
db.videos.countDocuments()   // Kết quả: 5
db.comments.countDocuments() // Kết quả: 6
db.likes.countDocuments()    // Kết quả: 10
db.hashtags.countDocuments() // Kết quả: 8
```

---

## 🎨 TÙY CHỈNH SAMPLE DATA

### Khi nào cần tùy chỉnh?

- Muốn thêm nhiều users hơn để test
- Cần thay đổi password của demo accounts
- Muốn tạo categories khác
- Cần thêm videos với nội dung cụ thể
- Test với số lượng data lớn hơn

### Cách thay đổi Sample Data

#### 1. Sửa MySQL Seeders

**Thêm/Sửa Users** - File: `src/database/seeders/20241209000001-demo-users.js`

```javascript
const bcrypt = require("bcrypt");

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash("NewPassword123", 12);

    await queryInterface.bulkInsert(
      "users",
      [
        {
          username: "new_user", // Thay đổi username
          email: "newuser@example.com", // Thay đổi email
          password_hash: hashedPassword, // Password: NewPassword123
          display_name: "New User", // Thay đổi tên hiển thị
          bio: "This is my bio", // Thay đổi bio
          avatar_url: "https://i.pravatar.cc/150?img=10",
          is_verified: false,
          is_active: true,
          follower_count: 0,
          following_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Thêm nhiều users nữa...
      ],
      {}
    );
  },
  // ...
};
```

**Thêm/Sửa Categories** - File: `src/database/seeders/20241209000002-demo-categories.js`

```javascript
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "categories",
      [
        {
          name: "Fashion", // Thêm category mới
          description: "Fashion and Style",
          icon_url: "👗",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Fitness",
          description: "Workout and Health",
          icon_url: "💪",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Thêm categories khác...
      ],
      {}
    );
  },
  // ...
};
```

**Thay đổi Follow Relationships** - File: `src/database/seeders/20241209000003-demo-follows.js`

```javascript
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "follows",
      [
        {
          follower_id: 6, // User mới (new_user) follow user khác
          following_id: 1, // Follow admin
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Thêm relationships mới...
      ],
      {}
    );
  },
  // ...
};
```

#### 2. Sửa MongoDB Seeder

**Thêm/Sửa Videos, Comments, Likes** - File: `src/database/seeders/mongodb-seeder.js`

```javascript
const mongoose = require("mongoose");

async function seedMongoDB() {
  // Kết nối MongoDB
  await mongoose.connect(process.env.MONGO_URI);

  // Import models
  const Video = require("../../models/Video_mongo");
  const Comment = require("../../models/Comment_mongo");
  const Like = require("../../models/Like_mongo");
  const Hashtag = require("../../models/Hashtag_mongo");

  // Xóa data cũ
  await Video.deleteMany({});
  await Comment.deleteMany({});
  await Like.deleteMany({});
  await Hashtag.deleteMany({});

  // Tạo videos mới
  const videos = await Video.insertMany([
    {
      user_id: 1, // Thay đổi user_id
      category_id: 1, // Thay đổi category
      title: "My Custom Video", // Thay đổi title
      description: "Custom description",
      video_url: "https://example.com/video.mp4",
      thumbnail_url: "https://example.com/thumb.jpg",
      duration: 45, // Thay đổi duration (seconds)
      views_count: 1000, // Thay đổi views
      likes_count: 50,
      comments_count: 10,
      shares_count: 5,
      hashtags: ["#custom", "#video"], // Thay đổi hashtags
      is_public: true,
      created_at: new Date(),
      updated_at: new Date(),
    },
    // Thêm videos khác...
  ]);

  // Tạo comments
  await Comment.insertMany([
    {
      video_id: videos[0]._id, // Link to video trên
      user_id: 2, // User comment
      content: "Great video!", // Nội dung comment
      parent_comment_id: null,
      likes_count: 5,
      created_at: new Date(),
      updated_at: new Date(),
    },
    // Thêm comments khác...
  ]);

  // Tạo likes
  await Like.insertMany([
    {
      video_id: videos[0]._id,
      user_id: 2,
      created_at: new Date(),
    },
    // Thêm likes khác...
  ]);

  // Tạo hashtags
  await Hashtag.insertMany([
    {
      name: "customtag",
      video_count: 5,
      views_count: 10000,
      created_at: new Date(),
      updated_at: new Date(),
    },
    // Thêm hashtags khác...
  ]);

  console.log("✅ MongoDB seeded successfully!");
  mongoose.disconnect();
}

seedMongoDB().catch(console.error);
```

### 3. Apply Changes (Áp dụng thay đổi)

Sau khi sửa seeder files:

```bash
# Bước 1: Xóa data cũ
npm run db:seed:undo        # Xóa MySQL data
# MongoDB sẽ tự xóa khi chạy mongodb-seeder.js

# Bước 2: Chạy lại seeders với data mới
npm run db:seed             # Seed MySQL
npm run db:seed:mongo       # Seed MongoDB

# Hoặc reset toàn bộ
npm run db:reset            # Xóa tất cả + tạo lại
```

### 4. Tips khi Tùy chỉnh

✅ **Best Practices:**

- Test seeders trên local trước khi commit
- Đảm bảo foreign keys hợp lệ (ví dụ: user_id phải tồn tại)
- Dùng bcrypt cho passwords (min 12 rounds)
- Tạo realistic data để test chính xác
- Document những thay đổi quan trọng

❌ **Tránh:**

- Hard-code sensitive data (API keys, real passwords)
- Tạo quá nhiều data không cần thiết
- Duplicate usernames/emails (vi phạm UNIQUE constraint)
- Follow relationships không hợp lệ (follower_id = following_id)

### 5. Generate Large Dataset (Data lớn để test performance)

Nếu cần test với nhiều data:

```javascript
// Tạo 1000 users
const users = [];
for (let i = 1; i <= 1000; i++) {
  users.push({
    username: `user${i}`,
    email: `user${i}@example.com`,
    password_hash: await bcrypt.hash("Password123", 12),
    display_name: `User ${i}`,
    created_at: new Date(),
    updated_at: new Date(),
  });
}
await queryInterface.bulkInsert("users", users);

// Tạo 10000 videos
const videos = [];
for (let i = 1; i <= 10000; i++) {
  videos.push({
    user_id: Math.floor(Math.random() * 1000) + 1,
    category_id: Math.floor(Math.random() * 12) + 1,
    title: `Video ${i}`,
    description: `Description for video ${i}`,
    video_url: `https://example.com/video${i}.mp4`,
    duration: Math.floor(Math.random() * 120) + 15,
    views_count: Math.floor(Math.random() * 100000),
    likes_count: Math.floor(Math.random() * 10000),
    created_at: new Date(),
  });
}
await Video.insertMany(videos);
```

---

## 👥 HƯỚNG DẪN CHO TEAM

### Setup Database Lần Đầu (New Member)

```bash
# 1. Clone repository
git clone <repo-url>
cd se-project-short-video-web-team4/src/backend

# 2. Install dependencies
npm install

# 3. Copy .env.example to .env và điền thông tin
cp .env.example .env
# Sửa DB_PASS, MONGO_URI trong .env

# 4. Tạo database MySQL
mysql -u root -p
CREATE DATABASE short_video_db;
exit;

# 5. Chạy full setup (migrations + seeds)
npm run db:setup
```

**Output thành công:**

```
✅ MySQL Database Synced
✅ Seeded 5 users
✅ Seeded 12 categories
✅ Seeded 8 follows
✅ MongoDB Connected for seeding
✅ Seeded 5 videos
✅ Seeded 6 comments
✅ Seeded 10 likes
✅ Seeded 8 hashtags
🎉 Database setup completed!
```

### Cập Nhật Database Khi Có Migration Mới

```bash
# Pull code mới
git pull origin <branch-name>

# Chạy migrations mới
npm run db:migrate

# (Optional) Chạy seeds mới nếu có
npm run db:seed
```

### Reset Database Hoàn Toàn

```bash
# Xóa tất cả và tạo lại từ đầu
npm run db:reset
```

⚠️ **Cảnh báo:** Lệnh này sẽ **XÓA TẤT CẢ DỮ LIỆU**!

---

## 🔧 TROUBLESHOOTING

### Lỗi: "Access denied for user"

**Nguyên nhân:** Sai username/password MySQL

**Giải pháp:**

```bash
# Kiểm tra .env
DB_USER=root
DB_PASS=<your-correct-password>

# Test kết nối
mysql -u root -p
```

### Lỗi: "Database does not exist"

**Nguyên nhân:** Chưa tạo database

**Giải pháp:**

```bash
mysql -u root -p
CREATE DATABASE short_video_db;
```

### Lỗi: "MongoDB connection failed"

**Nguyên nhân:** MongoDB chưa chạy

**Giải pháp:**

```bash
# Windows
net start MongoDB

# Mac/Linux
sudo service mongod start

# Docker
docker start mongodb
```

### Lỗi: "SequelizeDatabaseError: Table already exists"

**Nguyên nhân:** Table đã tồn tại từ trước

**Giải pháp:**

```bash
# Undo migrations trước
npm run db:migrate:undo:all

# Chạy lại
npm run db:migrate
```

### Lỗi: "Cannot find module 'sequelize-cli'"

**Nguyên nhân:** Chưa cài sequelize-cli

**Giải pháp:**

```bash
npm install --save-dev sequelize-cli
```

### Lỗi: "bcrypt is not a function" trong seeder

**Nguyên nhân:** Package bcrypt chưa được cài

**Giải pháp:**

```bash
npm install bcrypt
```

---

## 📝 TẠO MIGRATION MỚI

### Tạo Migration File

```bash
npx sequelize-cli migration:generate --name add-new-field-to-users
```

### Template Migration

```javascript
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "phone_number", {
      type: Sequelize.STRING(20),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "phone_number");
  },
};
```

---

## 📝 TẠO SEEDER MỚI

### Tạo Seeder File

```bash
npx sequelize-cli seed:generate --name demo-admins
```

### Template Seeder

```javascript
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "admins",
      [
        {
          user_id: 1,
          role: "super_admin",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("admins", null, {});
  },
};
```

---

## 🎯 BEST PRACTICES

### ✅ DO:

- Luôn test migrations trên local trước khi push
- Viết cả `up` và `down` methods
- Thêm indexes cho foreign keys
- Sử dụng transactions cho complex migrations
- Commit migration files vào Git
- Document những thay đổi quan trọng

### ❌ DON'T:

- Không sửa migration files đã được merge
- Không hard-code sensitive data trong seeders
- Không skip migrations khi pull code mới
- Không xóa migration files cũ
- Không commit .env file

---

## 📚 TÀI LIỆU THAM KHẢO

- [Sequelize Migrations](https://sequelize.org/docs/v6/other-topics/migrations/)
- [Sequelize CLI](https://github.com/sequelize/cli)
- [Mongoose Documentation](https://mongoosejs.com/docs/guide.html)

---

## 📞 HỖ TRỢ

Nếu gặp vấn đề:

1. Check logs trong terminal
2. Kiểm tra .env configuration
3. Verify MySQL và MongoDB đang chạy
4. Đọc error message kỹ càng
5. Hỏi team lead hoặc tạo issue trên Git

---

**Created by:** Development Team  
**Last Updated:** December 2024  
**Version:** 1.0.0
