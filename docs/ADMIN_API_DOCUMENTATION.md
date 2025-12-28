# 🛡️ Admin API Documentation

## Tổng Quan

API quản trị hệ thống cho admin, bao gồm thống kê dashboard, quản lý users, quản lý posts, và xử lý báo cáo.

**Base URL**: `http://localhost:5000/api/admin`

**⚠️ Tất cả endpoints đều yêu cầu authentication với admin token**

---

## 📋 Danh Sách Endpoints

### 1. GET /api/admin/stats
**Thống kê dashboard**

#### Request
```http
GET /api/admin/stats
Authorization: Bearer <admin_token>
```

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 1500,
      "new": 45
    },
    "videos": {
      "total": 5000,
      "new": 120
    },
    "engagement": {
      "totalViews": 1500000,
      "totalLikes": 250000,
      "totalComments": 80000
    },
    "reports": {
      "pending": 15,
      "reviewing": 8
    },
    "topUsers": [
      {
        "user_id": 5,
        "username": "topuser1",
        "display_name": "Top User",
        "follower_count": 50000,
        "avatar_url": "..."
      }
    ],
    "topVideos": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "Viral Video",
        "user_id": 5,
        "views_count": 100000,
        "likes_count": 15000,
        "comments_count": 2000,
        "thumbnail_url": "..."
      }
    ]
  }
}
```

---

### 2. GET /api/admin/users
**Quản lý users**

#### Request
```http
GET /api/admin/users?page=1&limit=20&search=john&status=active
Authorization: Bearer <admin_token>
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 20): Số lượng users mỗi trang
- `search` (optional): Tìm kiếm theo username, email, display_name
- `status` (optional, default: "all"): all, active, inactive, verified

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "user_id": 1,
        "username": "johndoe",
        "email": "john@example.com",
        "display_name": "John Doe",
        "bio": "...",
        "avatar_url": "...",
        "is_verified": false,
        "is_active": true,
        "follower_count": 150,
        "following_count": 80,
        "created_at": "2024-01-01T00:00:00.000Z",
        "updated_at": "2024-01-15T10:30:00.000Z"
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 1500,
    "pages": 75
  }
}
```

---

### 3. POST /api/admin/users/:id/ban
**Khóa user**

#### Request
```http
POST /api/admin/users/1/ban
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "reason": "Violating community guidelines - spam content"
}
```

#### Required Fields
- `reason` (string): Lý do khóa user

#### Response Success (200)
```json
{
  "success": true,
  "message": "User banned successfully",
  "data": {
    "message": "User banned successfully",
    "user": {
      "user_id": 1,
      "username": "johndoe",
      "is_active": false
    },
    "bannedBy": 100,
    "reason": "Violating community guidelines - spam content",
    "bannedAt": "2024-01-20T15:30:00.000Z"
  }
}
```

#### Response Error (400)
```json
{
  "message": "User is already banned"
}
```

---

### 4. POST /api/admin/users/:id/unban
**Mở khóa user** (Bonus endpoint)

#### Request
```http
POST /api/admin/users/1/unban
Authorization: Bearer <admin_token>
```

#### Response Success (200)
```json
{
  "success": true,
  "message": "User unbanned successfully",
  "data": {
    "message": "User unbanned successfully",
    "user": {
      "user_id": 1,
      "username": "johndoe",
      "is_active": true
    },
    "unbannedBy": 100,
    "unbannedAt": "2024-01-21T10:00:00.000Z"
  }
}
```

---

### 5. GET /api/admin/posts
**Quản lý posts**

#### Request
```http
GET /api/admin/posts?page=1&limit=20&search=funny&status=public&sortBy=-views_count
Authorization: Bearer <admin_token>
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 20): Số lượng posts mỗi trang
- `search` (optional): Tìm kiếm theo title, description
- `status` (optional, default: "all"): all, public, private, deleted
- `sortBy` (optional, default: "-createdAt"): Sắp xếp (prefix "-" for DESC)

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "user_id": 1,
        "category_id": 2,
        "title": "Funny video",
        "description": "...",
        "video_url": "...",
        "thumbnail_url": "...",
        "duration": 120,
        "views_count": 10000,
        "likes_count": 1500,
        "comments_count": 200,
        "shares_count": 50,
        "is_public": true,
        "is_deleted": false,
        "hashtags": ["funny", "viral"],
        "createdAt": "2024-01-10T12:00:00.000Z"
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 5000,
    "pages": 250
  }
}
```

---

### 6. DELETE /api/admin/posts/:id
**Xóa post**

#### Request
```http
DELETE /api/admin/posts/507f1f77bcf86cd799439011
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "reason": "Inappropriate content - violates terms of service"
}
```

#### Required Fields
- `reason` (string): Lý do xóa post

#### Response Success (200)
```json
{
  "success": true,
  "message": "Post deleted successfully",
  "data": {
    "message": "Post deleted successfully",
    "post": {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Funny video",
      "is_deleted": true
    },
    "deletedBy": 100,
    "reason": "Inappropriate content - violates terms of service",
    "deletedAt": "2024-01-20T16:00:00.000Z"
  }
}
```

#### Response Error (400)
```json
{
  "message": "Post is already deleted"
}
```

---

### 7. GET /api/admin/reports
**Xem báo cáo**

#### Request
```http
GET /api/admin/reports?page=1&limit=20&status=pending&type=video
Authorization: Bearer <admin_token>
```

#### Query Parameters
- `page` (optional, default: 1): Số trang
- `limit` (optional, default: 20): Số lượng reports mỗi trang
- `status` (optional, default: "all"): all, pending, reviewing, resolved, rejected
- `type` (optional, default: "all"): all, video, comment, user

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "report_id": 1,
        "reporter_id": 5,
        "reported_type": "video",
        "reported_id": "507f1f77bcf86cd799439011",
        "reason": "spam",
        "description": "This video is spam content",
        "status": "pending",
        "reviewed_by": null,
        "reviewed_at": null,
        "created_at": "2024-01-19T10:00:00.000Z",
        "reporter": {
          "user_id": 5,
          "username": "reporter1",
          "display_name": "Reporter User",
          "avatar_url": "..."
        }
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 50,
    "pages": 3
  }
}
```

---

### 8. PUT /api/admin/reports/:id
**Xử lý report**

#### Request - Mark as Reviewing
```http
PUT /api/admin/reports/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "reviewing"
}
```

#### Request - Resolve with Action
```http
PUT /api/admin/reports/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "resolved",
  "action": "ban_user"
}
```

#### Request - Reject
```http
PUT /api/admin/reports/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "rejected"
}
```

#### Required Fields
- `status` (string): reviewing, resolved, rejected

#### Optional Fields
- `action` (string): ban_user, delete_post (only when status is "resolved")

#### Response Success (200)
```json
{
  "success": true,
  "message": "Report handled successfully",
  "data": {
    "message": "Report handled successfully",
    "report": {
      "report_id": 1,
      "status": "resolved",
      "reviewed_by": 100,
      "reviewed_at": "2024-01-20T17:00:00.000Z"
    },
    "action": "ban_user"
  }
}
```

#### Response Error (400)
```json
{
  "message": "Invalid status. Must be one of: reviewing, resolved, rejected"
}
```

---

## 🔐 Authentication

### Admin Token
Tất cả admin endpoints yêu cầu JWT token với quyền admin.

### Header Format
```http
Authorization: Bearer <admin_access_token>
```

### Lấy Admin Token
```http
POST /login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin_password"
}
```

**Note**: Trong production, nên thêm middleware kiểm tra role admin.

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
- `403` - Forbidden (not admin)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🔄 Admin Workflows

### Workflow 1: Xử lý Report về Video

```bash
# 1. Xem danh sách reports pending
GET /api/admin/reports?status=pending&type=video

# 2. Đánh dấu report đang review
PUT /api/admin/reports/1
Body: { "status": "reviewing" }

# 3. Kiểm tra video bị report
GET /api/admin/posts?search=<video_id>

# 4. Xóa video nếu vi phạm
DELETE /api/admin/posts/<video_id>
Body: { "reason": "Report #1: Inappropriate content" }

# 5. Resolve report
PUT /api/admin/reports/1
Body: { "status": "resolved", "action": "delete_post" }
```

### Workflow 2: Xử lý Report về User

```bash
# 1. Xem reports về user
GET /api/admin/reports?type=user&status=pending

# 2. Review report
PUT /api/admin/reports/2
Body: { "status": "reviewing" }

# 3. Kiểm tra thông tin user
GET /api/admin/users?search=<username>

# 4. Ban user nếu vi phạm
POST /api/admin/users/<user_id>/ban
Body: { "reason": "Report #2: Spam behavior" }

# 5. Resolve report
PUT /api/admin/reports/2
Body: { "status": "resolved", "action": "ban_user" }
```

### Workflow 3: Quản lý Users

```bash
# 1. Xem danh sách users
GET /api/admin/users?page=1&limit=50

# 2. Tìm kiếm user cụ thể
GET /api/admin/users?search=suspicious_user

# 3. Ban user
POST /api/admin/users/123/ban
Body: { "reason": "Multiple violations" }

# 4. Unban user (nếu cần)
POST /api/admin/users/123/unban
```

---

## 🧪 Testing

### Sử dụng REST Client

1. Mở file `src/backend/src/admin.rest`
2. Đăng nhập với admin account
3. Copy access token
4. Replace `@adminToken` variable
5. Click "Send Request" để test

### Sử dụng cURL

```bash
# Get dashboard stats
curl http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get users
curl "http://localhost:5000/api/admin/users?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Ban user
curl -X POST http://localhost:5000/api/admin/users/1/ban \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Spam content"}'

# Delete post
curl -X DELETE http://localhost:5000/api/admin/posts/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Inappropriate content"}'

# Handle report
curl -X PUT http://localhost:5000/api/admin/reports/1 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "resolved", "action": "ban_user"}'
```

---

## 💡 Best Practices

### Security
- ✅ Luôn validate admin role trước khi cho phép access
- ✅ Log tất cả admin actions
- ✅ Require reason cho các actions quan trọng (ban, delete)
- ✅ Implement rate limiting cho admin endpoints
- ✅ Use strong authentication

### Performance
- Cache dashboard stats (refresh every 5-10 minutes)
- Use database indexes cho search queries
- Implement pagination cho tất cả list endpoints
- Optimize aggregation queries

### Monitoring
- Log tất cả admin actions vào database
- Track admin activity
- Set up alerts cho suspicious admin behavior
- Regular audit của admin actions

---

## 🔧 Advanced Features (Future)

### Admin Role Management
```javascript
// Middleware kiểm tra admin role
const isAdmin = async (req, res, next) => {
  const userId = req.user.id;
  const admin = await Admin.findOne({ where: { user_id: userId } });
  
  if (!admin || !admin.is_active) {
    return res.status(403).json({ message: "Admin access required" });
  }
  
  req.admin = admin;
  next();
};
```

### Admin Activity Log
```javascript
// Log admin actions
const logAdminAction = async (adminId, action, target, details) => {
  await AdminLog.create({
    admin_id: adminId,
    action, // 'ban_user', 'delete_post', 'resolve_report'
    target_type: target.type, // 'user', 'post', 'report'
    target_id: target.id,
    details: JSON.stringify(details),
    ip_address: req.ip,
    user_agent: req.headers['user-agent']
  });
};
```

---

## 📝 Notes

- Tất cả actions đều được log (console.log hiện tại, nên chuyển sang database)
- Soft delete được sử dụng cho posts (is_deleted flag)
- Ban user bằng cách set is_active = false
- Report status flow: pending → reviewing → resolved/rejected
- Actions (ban_user, delete_post) chỉ thực hiện khi status = "resolved"

---

**Last Updated**: December 26, 2024  
**Version**: 1.0.0  
**Status**: ✅ Ready for Testing
