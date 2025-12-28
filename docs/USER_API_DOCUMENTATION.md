# 👤 User API Documentation

## Tổng Quan

API quản lý thông tin user, bao gồm xem profile, cập nhật thông tin, tìm kiếm user, và quản lý followers/following.

**Base URL**: `http://localhost:5000/api`

---

## 📋 Danh Sách Endpoints

### 1. GET /api/users/:id
**Xem profile user**

#### Request
```http
GET /api/users/1
```

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "display_name": "John Doe",
    "bio": "I love creating videos!",
    "avatar_url": "https://example.com/avatar.jpg",
    "is_verified": false,
    "is_active": true,
    "follower_count": 150,
    "following_count": 80,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Response Error (404)
```json
{
  "message": "User not found"
}
```

---

### 2. PUT /api/users/:id
**Cập nhật profile** (Protected - Requires Authentication)

#### Request
```http
PUT /api/users/1
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "display_name": "John Doe Updated",
  "bio": "Video creator and enthusiast",
  "avatar_url": "https://example.com/new-avatar.jpg",
  "email": "newemail@example.com"
}
```

#### Allowed Fields
- `display_name` (string)
- `bio` (string)
- `avatar_url` (string)
- `email` (string, must be valid email)

#### Response Success (200)
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user_id": 1,
    "username": "johndoe",
    "display_name": "John Doe Updated",
    "bio": "Video creator and enthusiast",
    "avatar_url": "https://example.com/new-avatar.jpg",
    "email": "newemail@example.com",
    "is_verified": false,
    "is_active": true,
    "follower_count": 150,
    "following_count": 80,
    "updatedAt": "2024-01-16T14:20:00.000Z"
  }
}
```

#### Response Error (403)
```json
{
  "message": "You can only update your own profile"
}
```

#### Response Error (400)
```json
{
  "message": "Email already in use"
}
```

---

### 3. GET /api/users/search
**Tìm kiếm user**

#### Request
```http
GET /api/users/search?keyword=john&page=1&limit=10
```

#### Query Parameters
- `keyword` (required): Từ khóa tìm kiếm (username hoặc display_name)
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 10): Số lượng kết quả mỗi trang

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "user_id": 1,
        "username": "johndoe",
        "display_name": "John Doe",
        "avatar_url": "https://example.com/avatar.jpg",
        "bio": "Video creator",
        "is_verified": false,
        "follower_count": 150,
        "following_count": 80
      },
      {
        "user_id": 5,
        "username": "johnny",
        "display_name": "Johnny Smith",
        "avatar_url": "https://example.com/avatar2.jpg",
        "bio": "Content creator",
        "is_verified": true,
        "follower_count": 5000,
        "following_count": 200
      }
    ],
    "page": 1,
    "limit": 10,
    "total": 2,
    "pages": 1
  }
}
```

#### Response Error (400)
```json
{
  "message": "Keyword is required for search"
}
```

---

### 4. GET /api/users/:id/videos
**Lấy danh sách videos của user**

#### Request
```http
GET /api/users/1/videos?page=1&limit=10
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 10): Số lượng videos mỗi trang

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "videos": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "user_id": 1,
        "category_id": 2,
        "title": "My awesome video",
        "description": "Check out this cool video!",
        "video_url": "https://example.com/video.mp4",
        "thumbnail_url": "https://example.com/thumb.jpg",
        "duration": 120,
        "views_count": 1500,
        "likes_count": 250,
        "comments_count": 45,
        "shares_count": 30,
        "is_public": true,
        "hashtags": ["funny", "trending"],
        "createdAt": "2024-01-10T12:00:00.000Z"
      }
    ],
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

### 5. GET /api/users/:id/followers
**Lấy danh sách followers của user**

#### Request
```http
GET /api/users/1/followers?page=1&limit=20
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 20): Số lượng followers mỗi trang

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "followers": [
      {
        "user_id": 5,
        "username": "follower1",
        "display_name": "Follower One",
        "avatar_url": "https://example.com/avatar.jpg",
        "bio": "I follow cool people",
        "is_verified": false,
        "follower_count": 50,
        "following_count": 100
      },
      {
        "user_id": 8,
        "username": "follower2",
        "display_name": "Follower Two",
        "avatar_url": "https://example.com/avatar2.jpg",
        "bio": "Video enthusiast",
        "is_verified": true,
        "follower_count": 200,
        "following_count": 150
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

### 6. GET /api/users/:id/following
**Lấy danh sách following của user**

#### Request
```http
GET /api/users/1/following?page=1&limit=20
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 20): Số lượng following mỗi trang

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "following": [
      {
        "user_id": 10,
        "username": "creator1",
        "display_name": "Amazing Creator",
        "avatar_url": "https://example.com/avatar.jpg",
        "bio": "Creating awesome content",
        "is_verified": true,
        "follower_count": 10000,
        "following_count": 50
      },
      {
        "user_id": 15,
        "username": "creator2",
        "display_name": "Cool Videos",
        "avatar_url": "https://example.com/avatar2.jpg",
        "bio": "Daily video uploads",
        "is_verified": false,
        "follower_count": 5000,
        "following_count": 100
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 80,
    "pages": 4
  }
}
```

---

## 🔐 Authentication

Một số endpoints yêu cầu authentication (JWT token):

### Protected Endpoints
- `PUT /api/users/:id` - Cập nhật profile

### Header Format
```http
Authorization: Bearer <access_token>
```

### Lấy Access Token
Sử dụng endpoint login để lấy access token:

```http
POST /login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "password123"
}
```

Response:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "message": "Error description"
}
```

### HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token)
- `403` - Forbidden (invalid token or permission denied)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🧪 Testing

### Sử dụng REST Client (VS Code Extension)

1. Mở file `src/user.rest`
2. Cập nhật biến `@token` với access token của bạn
3. Click "Send Request" để test từng endpoint

### Sử dụng cURL

```bash
# Get user profile
curl http://localhost:5000/api/users/1

# Search users
curl "http://localhost:5000/api/users/search?keyword=john"

# Update profile (with token)
curl -X PUT http://localhost:5000/api/users/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"display_name": "New Name"}'

# Get user videos
curl http://localhost:5000/api/users/1/videos

# Get followers
curl http://localhost:5000/api/users/1/followers

# Get following
curl http://localhost:5000/api/users/1/following
```

---

## 💡 Best Practices

### Pagination
- Luôn sử dụng pagination cho danh sách dài
- Default limit: 10-20 items
- Maximum limit: 100 items

### Security
- Không bao giờ trả về `password_hash` trong response
- Validate tất cả input từ client
- Chỉ cho phép user cập nhật profile của chính họ
- Sử dụng HTTPS trong production

### Performance
- Cache kết quả search phổ biến
- Sử dụng database indexes cho các trường thường query
- Limit số lượng fields trả về nếu không cần thiết

---

## 🔄 Integration với Frontend

### React Example

```javascript
// Get user profile
const getUserProfile = async (userId) => {
  const response = await fetch(`http://localhost:5000/api/users/${userId}`);
  const data = await response.json();
  return data.data;
};

// Update profile
const updateProfile = async (userId, updates, token) => {
  const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(updates)
  });
  const data = await response.json();
  return data.data;
};

// Search users
const searchUsers = async (keyword, page = 1) => {
  const response = await fetch(
    `http://localhost:5000/api/users/search?keyword=${keyword}&page=${page}`
  );
  const data = await response.json();
  return data.data;
};
```

---

## 📝 Notes

- Tất cả timestamps sử dụng ISO 8601 format
- User IDs là integers (MySQL auto-increment)
- Video IDs là MongoDB ObjectIds
- Email validation được thực hiện ở cả client và server
- Follower/Following counts được tự động cập nhật khi có follow/unfollow

---

**Last Updated**: December 26, 2024  
**Version**: 1.0.0  
**Status**: ✅ Ready for Testing
