# API Quản lý Bài Đăng (Posts) - CRUD Documentation

## Tổng Quan

API này cung cấp đầy đủ chức năng CRUD (Create, Read, Update, Delete) và tìm kiếm cho quản lý bài đăng video.

**Base URL:** `http://localhost:3000/api/posts`

---

## 1. CREATE - Tạo Bài Đăng Mới

### Endpoint

```
POST /api/posts
```

### Authentication

- **Required:** Yes (Bearer Token)

### Request Body

```json
{
  "category_id": 1,
  "title": "Amazing short video tutorial",
  "description": "Learn how to create amazing short videos with simple tips",
  "video_url": "https://example.com/videos/tutorial.mp4",
  "thumbnail_url": "https://example.com/thumbnails/tutorial.jpg",
  "duration": 120,
  "is_public": true,
  "hashtags": ["tutorial", "video", "learn"],
  "music": {
    "title": "Background Music",
    "artist": "Artist Name",
    "url": "https://example.com/music.mp3"
  }
}
```

### Required Fields

- `category_id` (number): ID của danh mục
- `title` (string): Tiêu đề bài đăng (max 200 chars)
- `video_url` (string): URL video
- `duration` (number): Độ dài video (seconds)

### Optional Fields

- `description` (string): Mô tả bài đăng (max 5000 chars)
- `thumbnail_url` (string): URL ảnh thumbnail
- `is_public` (boolean): Công khai hay riêng tư (default: true)
- `hashtags` (array): Danh sách hashtag
- `music` (object): Thông tin nhạc nền

### Response (201 Created)

```json
{
  "message": "Post created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user_id": 1,
    "category_id": 1,
    "title": "Amazing short video tutorial",
    "description": "Learn how to create amazing short videos with simple tips",
    "video_url": "https://example.com/videos/tutorial.mp4",
    "thumbnail_url": "https://example.com/thumbnails/tutorial.jpg",
    "duration": 120,
    "views_count": 0,
    "likes_count": 0,
    "comments_count": 0,
    "shares_count": 0,
    "is_public": true,
    "is_deleted": false,
    "hashtags": ["tutorial", "video", "learn"],
    "music": {
      "title": "Background Music",
      "artist": "Artist Name",
      "url": "https://example.com/music.mp3"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

## 2. READ - Lấy Bài Đăng

### 2.1 Lấy Tất Cả Bài Đăng

#### Endpoint

```
GET /api/posts
```

#### Authentication

- **Required:** No

#### Query Parameters

| Parameter     | Type   | Default      | Description                            |
| ------------- | ------ | ------------ | -------------------------------------- |
| `page`        | number | 1            | Trang hiện tại                         |
| `limit`       | number | 10           | Số bài đăng mỗi trang                  |
| `sortBy`      | string | "-createdAt" | Sắp xếp theo (prefix `-` = descending) |
| `category_id` | number | null         | Lọc theo danh mục                      |

#### Example Requests

```
GET /api/posts?page=1&limit=20
GET /api/posts?page=1&limit=10&category_id=1
GET /api/posts?sortBy=-views_count&limit=15
```

#### Response (200 OK)

```json
{
  "message": "Posts retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user_id": 1,
      "category_id": 1,
      "title": "Amazing short video tutorial",
      "views_count": 150,
      "likes_count": 45,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "pages": 15
  }
}
```

---

### 2.2 Lấy Chi Tiết Một Bài Đăng

#### Endpoint

```
GET /api/posts/:postId
```

#### Authentication

- **Required:** No

#### URL Parameters

| Parameter | Type   | Description                   |
| --------- | ------ | ----------------------------- |
| `postId`  | string | MongoDB ObjectId của bài đăng |

#### Example Request

```
GET /api/posts/507f1f77bcf86cd799439011
```

#### Response (200 OK)

```json
{
  "message": "Post retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user_id": 1,
    "category_id": 1,
    "title": "Amazing short video tutorial",
    "description": "Learn how to create amazing short videos",
    "video_url": "https://example.com/videos/tutorial.mp4",
    "thumbnail_url": "https://example.com/thumbnails/tutorial.jpg",
    "duration": 120,
    "views_count": 150,
    "likes_count": 45,
    "comments_count": 12,
    "shares_count": 8,
    "is_public": true,
    "hashtags": ["tutorial", "video"],
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

#### Error Responses

```json
{
  "message": "Post not found"
}
```

---

### 2.3 Lấy Bài Đăng Của Một User

#### Endpoint

```
GET /api/posts/user/:userId
```

#### Authentication

- **Required:** No

#### URL Parameters

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| `userId`  | number | ID của user |

#### Query Parameters

| Parameter | Type   | Default | Description           |
| --------- | ------ | ------- | --------------------- |
| `page`    | number | 1       | Trang hiện tại        |
| `limit`   | number | 10      | Số bài đăng mỗi trang |

#### Example Request

```
GET /api/posts/user/1?page=1&limit=10
```

#### Response (200 OK)

```json
{
  "message": "User posts retrieved successfully",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

## 3. UPDATE - Cập Nhật Bài Đăng

### Endpoint

```
PUT /api/posts/:postId
```

### Authentication

- **Required:** Yes (Bearer Token)
- **Condition:** Chỉ user sở hữu bài đăng mới có thể cập nhật

### URL Parameters

| Parameter | Type   | Description                   |
| --------- | ------ | ----------------------------- |
| `postId`  | string | MongoDB ObjectId của bài đăng |

### Request Body (Fields Có Thể Cập Nhật)

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "thumbnail_url": "https://example.com/new-thumbnail.jpg",
  "is_public": false,
  "hashtags": ["new", "hashtags"],
  "music": {
    "title": "New Music",
    "artist": "New Artist",
    "url": "https://example.com/new-music.mp3"
  }
}
```

### Fields Có Thể Cập Nhật

- `title` (string, max 200 chars)
- `description` (string, max 5000 chars)
- `thumbnail_url` (string)
- `is_public` (boolean)
- `hashtags` (array)
- `music` (object)

### Fields Không Thể Cập Nhật (Bảo Vệ)

- `user_id`, `category_id`, `video_url`, `duration`
- `views_count`, `likes_count`, `comments_count`, `shares_count`
- `is_deleted`, `createdAt`, `updatedAt`

### Example Request

```
PUT /api/posts/507f1f77bcf86cd799439011
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "title": "Updated tutorial title",
  "is_public": true
}
```

### Response (200 OK)

```json
{
  "message": "Post updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Updated tutorial title",
    "updated_fields": {...}
  }
}
```

### Error Responses

```json
{
  "message": "You do not have permission to update this post"
}
```

---

## 4. DELETE - Xóa Bài Đăng

### Endpoint

```
DELETE /api/posts/:postId
```

### Authentication

- **Required:** Yes (Bearer Token)
- **Condition:** Chỉ user sở hữu bài đăng mới có thể xóa

### URL Parameters

| Parameter | Type   | Description                   |
| --------- | ------ | ----------------------------- |
| `postId`  | string | MongoDB ObjectId của bài đăng |

### Note

- Sử dụng **Soft Delete**: Không xóa khỏi database mà chỉ đánh dấu `is_deleted = true`
- Bài đăng đã xóa sẽ không xuất hiện trong các truy vấn list

### Example Request

```
DELETE /api/posts/507f1f77bcf86cd799439011
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Response (200 OK)

```json
{
  "message": "Post deleted successfully"
}
```

### Error Responses

```json
{
  "message": "Post not found"
}
```

```json
{
  "message": "You do not have permission to delete this post"
}
```

---

## 5. SEARCH - Tìm Kiếm Bài Đăng

### Endpoint

```
GET /api/posts/search/posts
```

### Authentication

- **Required:** No

### Query Parameters

| Parameter | Type   | Required | Description                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `keyword` | string | No       | Tìm kiếm trong title và description (regex, case-insensitive) |
| `hashtag` | string | No       | Tìm kiếm bài đăng có hashtag này                              |
| `page`    | number | No       | Trang hiện tại (default: 1)                                   |
| `limit`   | number | No       | Số bài đăng mỗi trang (default: 10)                           |

### Validation

- Ít nhất một trong `keyword` hoặc `hashtag` phải được cung cấp

### Example Requests

```
GET /api/posts/search/posts?keyword=tutorial
GET /api/posts/search/posts?hashtag=dance
GET /api/posts/search/posts?keyword=video&hashtag=tutorial&page=1&limit=20
```

### Response (200 OK)

```json
{
  "message": "Posts search results",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Amazing tutorial",
      "description": "Learn video creation",
      "hashtags": ["tutorial", "video"],
      "views_count": 100
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

### Error Response

```json
{
  "message": "Please provide keyword or hashtag for search"
}
```

---

## 6. TRENDING POSTS - Bài Đăng Xu Hướng

### Endpoint

```
GET /api/posts/trending/posts
```

### Authentication

- **Required:** No

### Query Parameters

| Parameter     | Type   | Default | Description        |
| ------------- | ------ | ------- | ------------------ |
| `limit`       | number | 10      | Số bài đăng trả về |
| `category_id` | number | null    | Lọc theo danh mục  |

### Sorting Logic

- Sắp xếp theo `views_count` giảm dần
- Nếu cùng số lượt xem, sắp xếp theo ngày tạo mới nhất

### Example Requests

```
GET /api/posts/trending/posts?limit=15
GET /api/posts/trending/posts?limit=10&category_id=1
```

### Response (200 OK)

```json
{
  "message": "Trending posts retrieved",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Most viewed post",
      "views_count": 5000,
      "likes_count": 250,
      "category_id": 1
    }
  ]
}
```

---

## 7. INCREMENT VIEWS - Tăng Lượt Xem

### Endpoint

```
POST /api/posts/:postId/views
```

### Authentication

- **Required:** No (Public endpoint)

### URL Parameters

| Parameter | Type   | Description                   |
| --------- | ------ | ----------------------------- |
| `postId`  | string | MongoDB ObjectId của bài đăng |

### Example Request

```
POST /api/posts/507f1f77bcf86cd799439011/views
```

### Response (200 OK)

```json
{
  "message": "Views count updated",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "views_count": 151
  }
}
```

---

## Error Responses Chung

### 400 Bad Request

```json
{
  "message": "Missing required fields: user_id, category_id, title, video_url, duration"
}
```

### 401 Unauthorized

```json
{
  "message": "Unauthorized - Token not provided"
}
```

### 403 Forbidden

```json
{
  "message": "Forbidden - Invalid or expired token"
}
```

### 404 Not Found

```json
{
  "message": "Post not found"
}
```

---

## Data Model - Video/Post Schema

```javascript
{
  _id: ObjectId,
  user_id: Number,              // ID của user tạo bài đăng
  category_id: Number,          // ID danh mục
  title: String,                // Tiêu đề (max 200 chars)
  description: String,          // Mô tả (max 5000 chars)
  video_url: String,            // URL video
  thumbnail_url: String,        // URL ảnh thumbnail
  duration: Number,             // Độ dài video (seconds)
  views_count: Number,          // Số lượt xem (default: 0)
  likes_count: Number,          // Số lượt thích (default: 0)
  comments_count: Number,       // Số bình luận (default: 0)
  shares_count: Number,         // Số lần chia sẻ (default: 0)
  is_public: Boolean,           // Công khai (default: true)
  is_deleted: Boolean,          // Đã xóa (default: false)
  hashtags: [String],           // Danh sách hashtag
  music: {
    title: String,
    artist: String,
    url: String
  },
  createdAt: Date,              // Ngày tạo
  updatedAt: Date               // Ngày cập nhật lần cuối
}
```

---

## Caching Strategy (Recommended)

- Cache trending posts: 1 hour
- Cache single post: 30 minutes
- Cache search results: 15 minutes
- Invalidate cache on create/update/delete

---

## Rate Limiting (Recommended)

- Search endpoint: 100 requests per 15 minutes per IP
- Create post: 50 posts per day per user
- Update/Delete: Unlimited per user

---

## Security Notes

1. **Authentication:** Tất cả create/update/delete endpoints yêu cầu JWT token
2. **Authorization:** User chỉ có thể update/delete bài đăng của chính họ
3. **Validation:** Tất cả input đều được validate trước khi lưu
4. **Soft Delete:** Bài đăng không bị xóa hoàn toàn mà chỉ được đánh dấu
5. **Data Sanitization:** Tất cả text inputs đều được trim() để xóa khoảng trắng

---

## Performance Optimization

- Indexes trên:
  - `user_id`, `created_at`
  - `category_id`, `views_count`
  - `hashtags`
  - `created_at`

---

## Future Enhancements

- [ ] Batch operations
- [ ] Video processing webhooks
- [ ] Analytics and statistics
- [ ] Recommendation engine
- [ ] Content moderation
- [ ] Advanced filtering options
