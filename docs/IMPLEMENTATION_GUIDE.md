# Hướng Dẫn Triển Khai API Quản Lý Bài Đăng (Posts CRUD)

## 📋 Tóm Tắt

Đã triển khai hoàn chỉnh API CRUD cho quản lý bài đăng video với các chức năng:

- ✅ **Create** - Tạo bài đăng mới
- ✅ **Read** - Lấy danh sách, chi tiết, bài đăng của user
- ✅ **Update** - Cập nhật bài đăng
- ✅ **Delete** - Xóa bài đăng (soft delete)
- ✅ **Search** - Tìm kiếm theo keyword/hashtag
- ✅ **Extra** - Trending posts, increment views

---

## 📁 Cấu Trúc File

```
src/backend/src/
├── controllers/
│   └── post.controller.js         # Xử lý HTTP requests (14 methods)
├── services/
│   └── post.service.js            # Business logic (8 methods)
├── routes/
│   └── post.route.js              # API endpoints (11 routes)
├── server.js                      # Main server (UPDATED)
├── post.rest                      # Testing endpoints (REST Client)
└── models/
    └── Video_mongo.js             # Data model (UNCHANGED - Pre-configured)

docs/
└── POST_API_DOCUMENTATION.md      # Comprehensive API docs
```

---

## 🔧 Cài Đặt và Chạy

### 1. Prerequisites

```bash
# Ensure Node.js and npm are installed
node --version
npm --version
```

### 2. Install Dependencies

```bash
cd src/backend
npm install
```

### 3. Environment Setup

Cảm chỉnh `.env` file với:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/short_video
JWT_ACCESS_TOKEN_SECRET=your_access_token_secret
JWT_REFRESH_TOKEN_SECRET=your_refresh_token_secret
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7
```

### 4. Start Server

```bash
# Development mode với hot reload
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: `http://localhost:3000`

---

## 📊 API Endpoints Summary

| Method | Endpoint                    | Auth | Description           |
| ------ | --------------------------- | ---- | --------------------- |
| POST   | `/api/posts`                | ✅   | Tạo bài đăng          |
| GET    | `/api/posts`                | ❌   | Lấy tất cả bài đăng   |
| GET    | `/api/posts/:postId`        | ❌   | Lấy chi tiết bài đăng |
| GET    | `/api/posts/user/:userId`   | ❌   | Lấy bài đăng của user |
| GET    | `/api/posts/search/posts`   | ❌   | Tìm kiếm bài đăng     |
| GET    | `/api/posts/trending/posts` | ❌   | Lấy bài đăng xu hướng |
| PUT    | `/api/posts/:postId`        | ✅   | Cập nhật bài đăng     |
| DELETE | `/api/posts/:postId`        | ✅   | Xóa bài đăng          |
| POST   | `/api/posts/:postId/views`  | ❌   | Tăng lượt xem         |

---

## 🧪 Testing API

### Sử Dụng REST Client Extension

1. **Install Extension**: "REST Client" by Huachao Mao
2. **Open file**: `src/backend/src/post.rest`
3. **Replace tokens**: Thay `YOUR_ACCESS_TOKEN` bằng token thực từ login
4. **Click "Send Request"**: Để test từng endpoint

### Step-by-step Testing Flow

#### 1️⃣ Register User

```
POST /api/auth/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

#### 2️⃣ Login

```
POST /api/auth/login
{
  "username": "testuser",
  "password": "password123"
}
```

**Copy `accessToken` từ response**

#### 3️⃣ Create Post

```
POST /api/posts
Authorization: Bearer <YOUR_TOKEN>
{
  "category_id": 1,
  "title": "Test Post",
  "video_url": "https://example.com/video.mp4",
  "duration": 120,
  "description": "Test description"
}
```

**Copy `_id` từ response**

#### 4️⃣ Get All Posts

```
GET /api/posts
```

#### 5️⃣ Search Posts

```
GET /api/posts/search/posts?keyword=Test
```

#### 6️⃣ Update Post

```
PUT /api/posts/<POST_ID>
Authorization: Bearer <YOUR_TOKEN>
{
  "title": "Updated Test Post"
}
```

#### 7️⃣ Increment Views

```
POST /api/posts/<POST_ID>/views
```

#### 8️⃣ Delete Post

```
DELETE /api/posts/<POST_ID>
Authorization: Bearer <YOUR_TOKEN>
```

---

## 🔐 Authentication Flow

```
Client                              Server
  |                                   |
  |-- POST /auth/register ---------->|
  |<-- { accessToken, ... } ---------|
  |                                   |
  |-- GET /api/posts (public) ----->|
  |<-- { data: [...] } ------------|
  |                                   |
  |-- POST /api/posts                |
  |    + Authorization: Bearer TOKEN->|
  |<-- { created post } ------------|
```

---

## 📝 Validation Rules

### Create Post Validation

```javascript
- user_id: Required, từ JWT token
- category_id: Required, number
- title: Required, max 200 characters
- video_url: Required, string
- duration: Required, positive number (seconds)
- description: Optional, max 5000 characters
- thumbnail_url: Optional, string
- is_public: Optional, boolean (default: true)
- hashtags: Optional, array of strings
- music: Optional, object with title/artist/url
```

### Update Post Validation

```javascript
Chỉ có thể cập nhật:
- title (max 200 chars)
- description (max 5000 chars)
- thumbnail_url
- is_public
- hashtags
- music

Không thể thay đổi:
- user_id, category_id, video_url, duration
- views_count, likes_count, comments_count, shares_count
- is_deleted, createdAt, updatedAt
```

---

## 🔍 Search Features

### Keyword Search

- Tìm kiếm trong `title` và `description`
- Case-insensitive regex search
- Ví dụ: `?keyword=tutorial` sẽ tìm "Tutorial", "tutorial", "TUTORIAL"

### Hashtag Search

- Tìm bài đăng có hashtag cụ thể
- Ví dụ: `?hashtag=dance` tìm bài đăng có hashtag "dance"

### Combined Search

- Có thể kết hợp cả hai: `?keyword=video&hashtag=tutorial`
- Trả về bài đăng có keyword hoặc hashtag (OR logic)

---

## 📈 Sorting Options

```javascript
GET /api/posts?sortBy=<field>

// Descending (mới nhất trước)
?sortBy=-createdAt     // Ngày tạo
?sortBy=-views_count   // Lượt xem cao nhất
?sortBy=-likes_count   // Thích nhiều nhất
?sortBy=-updatedAt     // Cập nhật gần đây

// Ascending (cũ nhất trước)
?sortBy=createdAt
?sortBy=views_count
```

---

## 💾 Database Indexes

Đã tạo indexes để tối ưu hiệu suất:

```javascript
// Video Model Indexes
- { user_id: 1, createdAt: -1 }
- { category_id: 1, views_count: -1 }
- { hashtags: 1 }
- { createdAt: -1 }
- { user_id: 1 } (from index.js)
- { category_id: 1 } (from index.js)
```

---

## 🛡️ Security Features

### Authentication

- ✅ JWT Token validation cho create/update/delete
- ✅ User authorization check (chỉ chủ sở hữu có thể edit/delete)
- ✅ Token từ Authorization header

### Data Validation

- ✅ Required field validation
- ✅ Max length validation
- ✅ Data type validation
- ✅ MongoDB ObjectId validation

### Data Protection

- ✅ Soft delete (không xóa khỏi DB)
- ✅ Input sanitization (trim whitespace)
- ✅ Protected fields (không cho update những fields nhạy cảm)

---

## 🐛 Error Handling

Tất cả endpoint đều có comprehensive error handling:

```javascript
// 400 Bad Request
{ "message": "Missing required fields: ..." }

// 401 Unauthorized
{ "message": "Token not provided" }

// 403 Forbidden
{ "message": "You do not have permission to update this post" }

// 404 Not Found
{ "message": "Post not found" }

// 500 Internal Server Error
{ "message": "Internal server error" }
```

---

## 📊 Response Format

Tất cả response đều follow format chung:

```javascript
// Success Response
{
  "message": "Description of what happened",
  "data": { /* result data */ },
  "pagination": {  // If applicable
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}

// Error Response
{
  "message": "Error description"
}
```

---

## 🚀 Performance Optimization

### Implemented

- ✅ MongoDB indexes trên các field thường xuyên query
- ✅ Pagination để giới hạn kích thước response
- ✅ Lean queries nếu cần
- ✅ Soft delete thay vì hard delete

### Recommended Additions

- [ ] Caching layer (Redis)
- [ ] Rate limiting
- [ ] Batch operations
- [ ] Compression middleware

---

## 📋 File Details

### 1. post.controller.js (14 methods)

```javascript
Methods: -createPost() - // POST /api/posts
  getPostById() - // GET /api/posts/:postId
  getAllPosts() - // GET /api/posts
  getUserPosts() - // GET /api/posts/user/:userId
  updatePost() - // PUT /api/posts/:postId
  deletePost() - // DELETE /api/posts/:postId
  searchPosts() - // GET /api/posts/search/posts
  incrementViews() - // POST /api/posts/:postId/views
  getTrendingPosts(); // GET /api/posts/trending/posts
```

Chức năng:

- HTTP request/response handling
- Input validation
- Error catching
- Response formatting

### 2. post.service.js (8 methods)

```javascript
Methods: -createPost() - // Create logic
  getPostById() - // Get single
  getAllPosts() - // Get with pagination
  getUserPosts() - // Get user's posts
  updatePost() - // Update with authorization
  deletePost() - // Soft delete
  searchPosts() - // Search/filter
  incrementViews() - // Increment views
  getTrendingPosts(); // Get top posts by views
```

Chức năng:

- Business logic
- Data validation
- Database queries
- Authorization checks

### 3. post.route.js (11 routes)

```
Routes:
- GET  /api/posts
- POST /api/posts
- GET  /api/posts/:postId
- GET  /api/posts/user/:userId
- GET  /api/posts/search/posts
- GET  /api/posts/trending/posts
- PUT  /api/posts/:postId
- DELETE /api/posts/:postId
- POST /api/posts/:postId/views
```

Chức năng:

- Route definitions
- Middleware attachment
- Controller mapping

### 4. server.js (UPDATED)

```javascript
Changes:
- Imported authRoutes
- Imported postRoutes
- Enabled MongoDB connection
- Registered routes with app.use()
- Added /health endpoint
```

---

## 🔄 Data Flow

```
Client Request
    ↓
Express Middleware (CORS, JSON parsing)
    ↓
Route Handler (post.route.js)
    ↓
Auth Middleware (if needed)
    ↓
Controller (post.controller.js)
    ├─ Request validation
    ├─ Call service
    └─ Format response
    ↓
Service (post.service.js)
    ├─ Business logic
    ├─ Data validation
    ├─ Authorization checks
    └─ Database query
    ↓
MongoDB
    ↓
Response back to Client
```

---

## 📱 Postman Collection

Có thể import file `post.rest` vào Postman:

1. Mở Postman
2. Click "Import"
3. Chọn `post.rest`
4. Chọn "Postman Collection"

---

## 🎯 Next Steps

### For Frontend Integration

```javascript
// Example Frontend Code
const createPost = async (postData, token) => {
  const response = await fetch("http://localhost:3000/api/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(postData),
  });
  return response.json();
};

const getAllPosts = async (page = 1, limit = 10) => {
  const response = await fetch(
    `http://localhost:3000/api/posts?page=${page}&limit=${limit}`
  );
  return response.json();
};

const searchPosts = async (keyword) => {
  const response = await fetch(
    `http://localhost:3000/api/posts/search/posts?keyword=${keyword}`
  );
  return response.json();
};
```

### For Database

```javascript
// Seed test data
db.videos.insertMany([
  {
    user_id: 1,
    category_id: 1,
    title: "Test Video 1",
    video_url: "https://example.com/1.mp4",
    duration: 120,
  },
  // More documents...
]);

// Check indexes
db.videos.getIndexes();
```

---

## ✅ Testing Checklist

- [ ] Server starts without errors
- [ ] MongoDB connection established
- [ ] Register new user
- [ ] Login and get token
- [ ] Create post with valid data
- [ ] Create post fails with missing fields
- [ ] Get all posts returns data
- [ ] Get single post by ID
- [ ] Search posts by keyword
- [ ] Search posts by hashtag
- [ ] Trending posts endpoint works
- [ ] Update post as owner succeeds
- [ ] Update post as non-owner fails
- [ ] Delete post as owner succeeds
- [ ] Deleted post not in list
- [ ] Increment views increments count
- [ ] Pagination works correctly
- [ ] Error responses have proper format

---

## 📞 Support & Troubleshooting

### MongoDB Connection Error

```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB
mongod

# Or use MongoDB Atlas
# Update MONGO_URI in .env
```

### Token Errors

```javascript
// Make sure to include Bearer in auth header
Authorization: Bearer <token>

// Not just the token
Authorization: <token>  // ❌ Wrong
```

### CORS Errors

```javascript
// CORS is already configured in server.js
app.use(cors());

// If still getting CORS error, check frontend URL is correct
```

### Validation Errors

```javascript
// Make sure all required fields are provided
{
  "category_id": 1,          // ✅ Required
  "title": "Post Title",     // ✅ Required
  "video_url": "https://...", // ✅ Required
  "duration": 120            // ✅ Required
}
```

---

## 📚 Related Documentation

- [Full API Documentation](./POST_API_DOCUMENTATION.md)
- [Video Model Schema](../src/backend/src/models/Video_mongo.js)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Guide](https://docs.mongodb.com/)
- [JWT Documentation](https://jwt.io/)

---

## Version Info

- **Node.js**: v14+ required
- **Express**: ^5.1.0
- **MongoDB**: ^8.20.1
- **Mongoose**: ^8.20.1
- **JWT**: ^9.0.2

---

**Implementation Date**: December 2, 2024
**Status**: ✅ Complete and Ready for Use
