# 🚀 Backend - Short Video Web Application

## 📋 Tổng Quan

Backend server xây dựng bằng **Node.js + Express.js** với hỗ trợ **MongoDB** và **MySQL** cho ứng dụng chia sẻ video ngắn.

**Status**: ✅ Production Ready  
**Version**: 1.0.0

---

## 📁 Cấu Trúc Dự Án

```
backend/
├── src/
│   ├── server.js                 # Main Express server
│   ├── authServer.js             # Auth server
│   │
│   ├── config/                   # Database configurations
│   │   ├── mongo.js              # MongoDB connection
│   │   ├── mysql.js              # MySQL connection
│   │   └── auth.js               # Auth configuration
│   │
│   ├── controllers/              # HTTP request handlers
│   │   ├── auth.controller.js    # Authentication logic
│   │   ├── user.controller.js    # User management
│   │   └── post.controller.js    # Post/Video CRUD ✨ NEW
│   │
│   ├── services/                 # Business logic layer
│   │   ├── auth.service.js       # Auth business logic
│   │   ├── user.service.js       # User business logic
│   │   └── post.service.js       # Post CRUD logic ✨ NEW
│   │
│   ├── routes/                   # API endpoints
│   │   ├── auth.route.js         # Auth routes
│   │   ├── user.route.js         # User routes
│   │   └── post.route.js         # Post routes ✨ NEW
│   │
│   ├── models/                   # Database models
│   │   ├── User_mysql.js         # User (Sequelize)
│   │   ├── Video_mongo.js        # Video/Post (Mongoose)
│   │   ├── Comment_mongo.js      # Comment (Mongoose)
│   │   ├── Like_mongo.js         # Like (Mongoose)
│   │   ├── Follow_mysql.js       # Follow (Sequelize)
│   │   ├── Category_mysql.js     # Category (Sequelize)
│   │   └── ... other models
│   │
│   ├── middlewares/              # Express middlewares
│   │   └── auth.middleware.js    # JWT authentication
│   │
│   ├── utils/                    # Utility functions
│   │   └── jwt.js                # JWT helper functions
│   │
│   ├── post.rest                 # REST Client test file ✨ NEW
│   └── request.rest              # Other REST requests
│
├── .env                          # Environment variables
├── .env.example                  # Example env
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🚀 Cài Đặt & Chạy

### Prerequisites

- **Node.js**: v14 trở lên
- **npm**: v6 trở lên
- **MongoDB**: v4.4+ (nếu sử dụng)
- **MySQL**: v5.7+ (nếu sử dụng)

### 1. Cài Đặt Dependencies

```bash
npm install
```

### 2. Cấu Hình Environment

Tạo file `.env` trong thư mục backend:

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/short_video

# MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=short_video

# JWT
JWT_ACCESS_TOKEN_SECRET=your_access_token_secret
JWT_REFRESH_TOKEN_SECRET=your_refresh_token_secret
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7
```

### 3. Chạy Server

#### Development Mode (với hot reload)

```bash
npm run dev
```

#### Production Mode

```bash
npm start
```

#### Chạy Auth Server (tách biệt)

```bash
npm run devAuth
```

Server sẽ chạy tại: `http://localhost:3000`

---

## 📡 API Endpoints

### Authentication Routes

```
POST   /api/auth/register         # Đăng ký tài khoản
POST   /api/auth/login            # Đăng nhập
POST   /api/auth/token            # Refresh token
POST   /api/auth/logout           # Đăng xuất
```

### Post/Video CRUD Routes ✨ NEW

```
GET    /api/posts                 # Lấy tất cả bài đăng
POST   /api/posts                 # Tạo bài đăng mới
GET    /api/posts/:postId         # Lấy chi tiết bài đăng
PUT    /api/posts/:postId         # Cập nhật bài đăng
DELETE /api/posts/:postId         # Xóa bài đăng
GET    /api/posts/user/:userId    # Lấy bài của user
GET    /api/posts/search/posts    # Tìm kiếm bài
GET    /api/posts/trending/posts  # Lấy trending
POST   /api/posts/:postId/views   # Tăng lượt xem
```

---

## 🗄️ Databases

### MongoDB (Mongoose)

- **Videos/Posts**: Bài đăng video
- **Comments**: Bình luận
- **Likes**: Lượt thích
- **Hashtags**: Hashtag
- **Playlists**: Danh sách phát
- **Search History**: Lịch sử tìm kiếm
- **Watch History**: Lịch sử xem

### MySQL (Sequelize)

- **Users**: Thông tin người dùng
- **Categories**: Danh mục
- **Follows**: Theo dõi
- **Notifications**: Thông báo
- **Reports**: Báo cáo
- **Admin**: Quản trị viên

---

## 🔐 Authentication

Ứng dụng sử dụng **JWT (JSON Web Token)** để xác thực:

### Token Structure

```javascript
// Access Token (ngắn hạn - 15 phút)
{
  id: user_id,
  iat: issued_at,
  exp: expiration_time
}

// Refresh Token (dài hạn - 7 ngày)
Dùng để tạo access token mới khi hết hạn
```

### Usage

```javascript
// Header format
Authorization: Bearer <access_token>

// Example
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📝 Project Stages

### Phase 1: Authentication ✅

- User registration
- User login/logout
- Token management
- Password hashing

### Phase 2: Post CRUD ✅ NEW

- Create posts
- Read posts (all, single, user's)
- Update posts
- Delete posts
- Search posts
- Trending posts
- View counting

### Phase 3: Social Features (Coming)

- Comments
- Likes/Unlikes
- Follows/Unfollows
- Shares
- Notifications

---

## 🧪 Testing

### Using REST Client Extension

1. Install "REST Client" extension in VS Code
2. Open `src/post.rest` (for POST CRUD)
3. Click "Send Request" to test endpoints

### Example Test Flow

```bash
# 1. Register
POST http://localhost:3000/api/auth/register
{ "username": "user1", "email": "user@example.com", "password": "pass123" }

# 2. Login
POST http://localhost:3000/api/auth/login
{ "username": "user1", "password": "pass123" }

# 3. Create Post (use token from login)
POST http://localhost:3000/api/posts
Authorization: Bearer <token>
{ "category_id": 1, "title": "My Video", "video_url": "...", "duration": 120 }

# 4. Get All Posts
GET http://localhost:3000/api/posts

# 5. Search Posts
GET http://localhost:3000/api/posts/search/posts?keyword=video
```

---

## 🔧 Configuration

### Environment Variables

| Variable             | Default     | Description                     |
| -------------------- | ----------- | ------------------------------- |
| `PORT`               | 3000        | Server port                     |
| `NODE_ENV`           | development | Environment                     |
| `MONGO_URI`          | localhost   | MongoDB URI                     |
| `JWT_ACCESS_EXPIRE`  | 15m         | Access token expiration         |
| `JWT_REFRESH_EXPIRE` | 7           | Refresh token expiration (days) |

### Database Connection

**MongoDB** - Async connection in `config/mongo.js`

```javascript
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ Connection error:", error);
  }
};
```

**MySQL** - Sequelize in `config/mysql.js`

```javascript
const { Sequelize } = require("sequelize");
const sequelize = new Sequelize({
  host: process.env.DB_HOST,
  dialect: "mysql",
  // ... config
});
```

---

## 📦 Dependencies

| Package      | Version | Purpose          |
| ------------ | ------- | ---------------- |
| express      | ^5.1.0  | Web framework    |
| mongoose     | ^8.20.1 | MongoDB ODM      |
| sequelize    | ^6.37.7 | MySQL ORM        |
| jsonwebtoken | ^9.0.2  | JWT token        |
| bcrypt       | ^6.0.0  | Password hashing |
| cors         | ^2.8.5  | CORS middleware  |
| dotenv       | ^17.2.3 | Environment vars |
| nodemon      | ^3.1.11 | Dev hot reload   |

---

## 🔒 Security

### Implemented Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ CORS protection
- ✅ Input validation
- ✅ Authorization checks
- ✅ Soft delete
- ✅ Error sanitization

### Best Practices

- Sensitive data in environment variables
- No secrets in version control
- Proper error messages (no data leaks)
- SQL injection prevention (ORM)
- XSS prevention (JSON output)

---

## 📊 Data Models

### Post/Video Model (MongoDB)

```javascript
{
  _id: ObjectId,
  user_id: Number,
  category_id: Number,
  title: String,
  description: String,
  video_url: String,
  thumbnail_url: String,
  duration: Number,
  views_count: Number,
  likes_count: Number,
  comments_count: Number,
  shares_count: Number,
  is_public: Boolean,
  is_deleted: Boolean,
  hashtags: [String],
  music: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### User Model (MySQL)

```javascript
{
  user_id: Integer (Primary Key),
  username: String (Unique),
  email: String (Unique),
  password_hash: String,
  display_name: String,
  bio: String,
  avatar_url: String,
  is_verified: Boolean,
  is_active: Boolean,
  follower_count: Number,
  following_count: Number,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## 🚨 Common Issues & Solutions

### MongoDB Connection Error

```bash
# Make sure MongoDB is running
mongod

# Or use MongoDB Atlas
# Update MONGO_URI in .env
```

### Port Already in Use

```bash
# Change PORT in .env
# Or kill process using port
lsof -i :3000
kill -9 <PID>
```

### Node Modules Issues

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### JWT Token Errors

```
401 Unauthorized: No token provided
403 Forbidden: Invalid or expired token

# Solution: Include Bearer token in Authorization header
```

---

## 📚 Documentation

### Main Documentation Files

- **[POST_API_DOCUMENTATION.md](../docs/POST_API_DOCUMENTATION.md)** - Complete API reference
- **[IMPLEMENTATION_GUIDE.md](../docs/IMPLEMENTATION_GUIDE.md)** - Setup and usage
- **[ARCHITECTURE.md](../ARCHITECTURE.md)** - System architecture

### Quick Reference

- **[QUICK_REFERENCE.md](../QUICK_REFERENCE.md)** - Endpoints at a glance
- **[post.rest](./src/post.rest)** - Test examples

---

## 🔄 Git Workflow

```bash
# Clone repository
git clone https://github.com/angquoc/se-project-short-video-web-team4.git

# Switch to feature branch
git checkout feature/CRUD-for-post

# Pull latest changes
git pull origin feature/CRUD-for-post

# Create new branch for feature
git checkout -b feature/your-feature

# Commit changes
git add .
git commit -m "feat: your feature description"

# Push to remote
git push origin feature/your-feature

# Create Pull Request on GitHub
```

---

## 📈 Performance Tips

### Database Optimization

- Use MongoDB indexes for frequent queries
- Use MySQL foreign keys for relationships
- Implement pagination for large datasets
- Use field selection to reduce data transfer

### API Optimization

- Add response compression
- Implement caching layer (Redis)
- Use connection pooling
- Monitor query performance

### Code Optimization

- Use async/await properly
- Avoid nested callbacks
- Implement error handling
- Add request logging

---

## 🎯 Development Checklist

- [ ] Install dependencies
- [ ] Configure .env file
- [ ] Test database connections
- [ ] Run development server
- [ ] Test all endpoints
- [ ] Check authentication flow
- [ ] Verify error handling
- [ ] Test with frontend
- [ ] Deploy to staging
- [ ] Performance testing

---

## 🤝 Contributing

1. Create a new branch for your feature
2. Follow the project structure
3. Write clear commit messages
4. Test your changes
5. Create a pull request

### Code Style

- Use camelCase for variables/functions
- Use PascalCase for classes/models
- Add comments for complex logic
- Follow Express.js best practices

---

## 📞 Support & Contacts

### Team Members

- Backend Lead: [Your Name]
- Project Owner: angquoc

### Issues & Questions

- Create an issue on GitHub
- Contact: [Your Email]

---

## 📄 License

ISC License

---

## 📋 Changelog

### v1.0.0 (December 2, 2024)

- ✅ Initial backend setup
- ✅ Authentication system (register, login, logout)
- ✅ Post CRUD API
- ✅ Database models (MongoDB & MySQL)
- ✅ JWT authentication
- ✅ Comprehensive documentation

---

## 🚀 Quick Links

| Resource          | Link                                                           |
| ----------------- | -------------------------------------------------------------- |
| API Documentation | [POST_API_DOCUMENTATION.md](../docs/POST_API_DOCUMENTATION.md) |
| Setup Guide       | [IMPLEMENTATION_GUIDE.md](../docs/IMPLEMENTATION_GUIDE.md)     |
| Architecture      | [ARCHITECTURE.md](../ARCHITECTURE.md)                          |
| Test File         | [post.rest](./src/post.rest)                                   |
| Server Entry      | [server.js](./src/server.js)                                   |

---

## ✅ Status

- ✅ Backend Setup: Complete
- ✅ Authentication: Complete
- ✅ Post CRUD: Complete
- ✅ Documentation: Complete
- ✅ Testing: Ready

**Ready for Development & Testing!** 🎉

---

**Last Updated**: December 2, 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
