# 📤 Upload API Documentation (Cloudinary Integration)

## Tổng Quan

API upload tích hợp Cloudinary cho video và image storage với các tính năng:
- ✅ Video upload với auto-transcoding
- ✅ Automatic thumbnail generation
- ✅ Image upload (thumbnails, avatars)
- ✅ File validation (size, format, duration)
- ✅ Progress tracking support
- ✅ Video processing và optimization

**Base URL**: `http://localhost:5000/api/upload`

**⚠️ Tất cả endpoints đều yêu cầu authentication**

---

## 📋 Danh Sách Endpoints

### 1. POST /api/upload/video
**Upload video lên Cloudinary**

#### Request
```http
POST /api/upload/video
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

Form Data:
- video: [video file]
```

#### File Requirements
- **Max size**: 100MB (configurable)
- **Allowed formats**: mp4, webm, mov, avi
- **Max duration**: 180 seconds (3 minutes)
- **Field name**: `video`

#### Response Success (200)
```json
{
  "success": true,
  "message": "Video uploaded successfully",
  "data": {
    "video": {
      "public_id": "videos/abc123xyz",
      "url": "https://res.cloudinary.com/your-cloud/video/upload/v1234567890/videos/abc123xyz.mp4",
      "format": "mp4",
      "size": 15728640,
      "duration": 120.5,
      "width": 1920,
      "height": 1080
    },
    "thumbnail": {
      "url": "https://res.cloudinary.com/your-cloud/video/upload/v1234567890/videos/abc123xyz.jpg",
      "public_id": "videos/abc123xyz_thumbnail"
    }
  }
}
```

#### Features
- ✅ Automatic quality optimization
- ✅ Auto-format conversion
- ✅ Thumbnail generation at 1 second mark
- ✅ Metadata extraction (duration, dimensions)

---

### 2. POST /api/upload/thumbnail
**Upload thumbnail image**

#### Request
```http
POST /api/upload/thumbnail
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

Form Data:
- image: [image file]
```

#### File Requirements
- **Max size**: 5MB
- **Allowed formats**: jpg, jpeg, png, webp, gif
- **Field name**: `image`

#### Response Success (200)
```json
{
  "success": true,
  "message": "Thumbnail uploaded successfully",
  "data": {
    "public_id": "thumbnails/xyz789abc",
    "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/thumbnails/xyz789abc.jpg",
    "format": "jpg",
    "size": 524288,
    "width": 1280,
    "height": 720
  }
}
```

#### Features
- ✅ Automatic resize to 1280x720 (limit)
- ✅ Quality optimization
- ✅ Format auto-conversion

---

### 3. POST /api/upload/avatar
**Upload user avatar**

#### Request
```http
POST /api/upload/avatar
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

Form Data:
- image: [image file]
```

#### File Requirements
- **Max size**: 5MB
- **Allowed formats**: jpg, jpeg, png, webp, gif
- **Field name**: `image`

#### Response Success (200)
```json
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "data": {
    "public_id": "avatars/user123",
    "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/avatars/user123.jpg",
    "format": "jpg",
    "size": 262144,
    "width": 500,
    "height": 500
  }
}
```

---

### 4. GET /api/upload/video/:publicId/info
**Lấy thông tin video**

#### Request
```http
GET /api/upload/video/videos%2Fabc123xyz/info
Authorization: Bearer <access_token>
```

**Note**: URL encode the publicId (replace `/` with `%2F`)

#### Response Success (200)
```json
{
  "success": true,
  "data": {
    "public_id": "videos/abc123xyz",
    "url": "https://res.cloudinary.com/your-cloud/video/upload/v1234567890/videos/abc123xyz.mp4",
    "format": "mp4",
    "duration": 120.5,
    "width": 1920,
    "height": 1080,
    "size": 15728640,
    "created_at": "2024-01-20T10:30:00Z"
  }
}
```

---

### 5. DELETE /api/upload/video/:publicId
**Xóa video khỏi Cloudinary**

#### Request
```http
DELETE /api/upload/video/videos%2Fabc123xyz
Authorization: Bearer <access_token>
```

#### Response Success (200)
```json
{
  "success": true,
  "message": "Video deleted successfully",
  "data": {
    "result": "ok",
    "message": "Video deleted successfully"
  }
}
```

---

### 6. DELETE /api/upload/image/:publicId
**Xóa image khỏi Cloudinary**

#### Request
```http
DELETE /api/upload/image/thumbnails%2Fxyz789abc
Authorization: Bearer <access_token>
```

#### Response Success (200)
```json
{
  "success": true,
  "message": "Image deleted successfully",
  "data": {
    "result": "ok",
    "message": "Image deleted successfully"
  }
}
```

---

## 🔐 Authentication

### Header Format
```http
Authorization: Bearer <access_token>
```

### Lấy Access Token
```http
POST /login
Content-Type: application/json

{
  "username": "user",
  "password": "password"
}
```

---

## 📊 Error Responses

### File Too Large
```json
{
  "success": false,
  "message": "File size exceeds maximum allowed size of 100MB"
}
```

### Invalid Format
```json
{
  "success": false,
  "message": "Invalid video format. Allowed: mp4, webm, mov, avi"
}
```

### No File Provided
```json
{
  "success": false,
  "message": "No video file provided"
}
```

### Validation Failed
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "File size exceeds maximum allowed size of 100MB",
    "Invalid format. Allowed: mp4, webm, mov, avi"
  ]
}
```

### Unauthorized
```
Status: 401 Unauthorized
```

### Forbidden
```
Status: 403 Forbidden
```

---

## 🎬 Video Processing Features

### 1. Automatic Transcoding
Videos được tự động transcode sang format tối ưu:
- Quality: auto (adaptive quality)
- Format: auto (best format for browser)

### 2. Thumbnail Generation
Thumbnail tự động được tạo từ video:
- Time: 1 second mark
- Size: 1280x720
- Format: JPG
- Quality: auto

### 3. Metadata Extraction
Thông tin được extract tự động:
- Duration (seconds)
- Dimensions (width x height)
- Format
- File size

### 4. Optimization
- Automatic quality optimization
- Format conversion
- Compression
- CDN delivery

---

## 📏 File Limits & Validation

### Video Limits
```javascript
{
  maxSize: 100MB,          // MAX_VIDEO_SIZE in .env
  maxDuration: 180,        // MAX_VIDEO_DURATION in .env (seconds)
  allowedFormats: [        // ALLOWED_VIDEO_FORMATS in .env
    "mp4",
    "webm", 
    "mov",
    "avi"
  ]
}
```

### Image Limits
```javascript
{
  maxSize: 5MB,            // MAX_IMAGE_SIZE in .env
  allowedFormats: [        // ALLOWED_IMAGE_FORMATS in .env
    "jpg",
    "jpeg",
    "png",
    "webp",
    "gif"
  ]
}
```

### Configuration (.env)
```env
# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_VIDEO_FOLDER=videos
CLOUDINARY_THUMBNAIL_FOLDER=thumbnails
CLOUDINARY_AVATAR_FOLDER=avatars

# Upload Limits
MAX_VIDEO_SIZE=104857600        # 100MB in bytes
MAX_IMAGE_SIZE=5242880          # 5MB in bytes
MAX_VIDEO_DURATION=180          # 3 minutes
ALLOWED_VIDEO_FORMATS=mp4,webm,mov,avi
ALLOWED_IMAGE_FORMATS=jpg,jpeg,png,webp,gif
```

---

## 🧪 Testing

### Using Postman/Thunder Client

#### 1. Upload Video
```
POST http://localhost:5000/api/upload/video
Headers:
  Authorization: Bearer YOUR_TOKEN
Body (form-data):
  video: [select file]
```

#### 2. Upload Thumbnail
```
POST http://localhost:5000/api/upload/thumbnail
Headers:
  Authorization: Bearer YOUR_TOKEN
Body (form-data):
  image: [select file]
```

### Using cURL

#### Upload Video
```bash
curl -X POST http://localhost:5000/api/upload/video \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "video=@/path/to/video.mp4"
```

#### Upload Thumbnail
```bash
curl -X POST http://localhost:5000/api/upload/thumbnail \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@/path/to/thumbnail.jpg"
```

#### Get Video Info
```bash
curl http://localhost:5000/api/upload/video/videos%2Fabc123/info \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Delete Video
```bash
curl -X DELETE http://localhost:5000/api/upload/video/videos%2Fabc123 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔄 Complete Upload Workflow

### Create Post with Video

```javascript
// Step 1: Login
const loginRes = await fetch('/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'user', password: 'pass' })
});
const { accessToken } = await loginRes.json();

// Step 2: Upload video
const formData = new FormData();
formData.append('video', videoFile);

const uploadRes = await fetch('/api/upload/video', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${accessToken}` },
  body: formData
});
const { data } = await uploadRes.json();

// Step 3: Create post with video URL
const postRes = await fetch('/api/posts', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'My Video',
    description: 'Check this out!',
    video_url: data.video.url,
    thumbnail_url: data.thumbnail.url,
    duration: data.video.duration,
    category_id: 1
  })
});
```

---

## 📱 Frontend Integration

### React Example with Progress

```javascript
import { useState } from 'react';

function VideoUpload() {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file) => {
    setUploading(true);
    
    const formData = new FormData();
    formData.append('video', file);

    try {
      const xhr = new XMLHttpRequest();
      
      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          console.log('Upload successful:', response.data);
        }
        setUploading(false);
      });

      xhr.open('POST', '/api/upload/video');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploading(false);
    }
  };

  return (
    <div>
      <input 
        type="file" 
        accept="video/*"
        onChange={(e) => handleUpload(e.target.files[0])}
        disabled={uploading}
      />
      {uploading && (
        <div>
          <progress value={progress} max="100" />
          <span>{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
}
```

---

## 💡 Best Practices

### Security
- ✅ Always validate file type on server
- ✅ Enforce file size limits
- ✅ Require authentication
- ✅ Sanitize filenames
- ✅ Use HTTPS in production

### Performance
- ✅ Use CDN URLs from Cloudinary
- ✅ Enable auto-format and auto-quality
- ✅ Implement client-side compression
- ✅ Show upload progress
- ✅ Handle large files with streaming

### User Experience
- ✅ Show upload progress
- ✅ Validate files before upload
- ✅ Provide clear error messages
- ✅ Support drag-and-drop
- ✅ Preview before upload

---

## 🚀 Advanced Features

### Custom Transformations
```javascript
// In cloudinary.service.js
const customTransformation = cloudinary.url(publicId, {
  transformation: [
    { width: 1280, height: 720, crop: 'fill' },
    { quality: 'auto:best' },
    { effect: 'sharpen' },
    { fetch_format: 'auto' }
  ]
});
```

### Multiple Thumbnails
```javascript
// Generate thumbnails at different timestamps
const thumbnails = [1, 5, 10].map(second => 
  cloudinary.url(videoPublicId, {
    resource_type: 'video',
    transformation: [
      { start_offset: second },
      { width: 320, height: 180, crop: 'fill' }
    ]
  })
);
```

### Adaptive Streaming
```javascript
// HLS streaming URL
const streamUrl = cloudinary.url(videoPublicId, {
  resource_type: 'video',
  streaming_profile: 'hd',
  format: 'm3u8'
});
```

---

## 📝 Notes

- Cloudinary automatically handles CDN distribution
- Videos are stored permanently until deleted
- Thumbnails are generated asynchronously
- Public IDs include folder path (e.g., `videos/abc123`)
- URL encode public IDs when using in API calls
- Free tier has upload limits - check Cloudinary dashboard

---

**Last Updated**: December 26, 2024  
**Version**: 1.0.0  
**Status**: ✅ Ready for Testing
