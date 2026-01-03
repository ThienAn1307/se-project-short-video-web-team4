# Debug Video URLs Issue - UPDATED

## ❌ Vấn đề phát hiện:
Video load error ngay cả khi URL trông đúng:
```
https://res.cloudinary.com/dvmkiea0y/video/upload/v1767024221/videos/momp0ev0tvbzr5w6dzaj.mp4
```

## 🔍 Nguyên nhân có thể:

### 1. **File video không tồn tại trên Cloudinary**
Backend đã tạo post nhưng video upload failed hoặc bị xóa.

### 2. **Backend lưu sai URL vào database**
`video_url` trong database đang chứa thumbnail URL thay vì video URL.

## ✅ Giải pháp đã implement:

### 1. **Skip videos không hợp lệ**
Frontend giờ sẽ:
- Kiểm tra `video_url` có phải video URL hợp lệ không
- Nếu là image URL → thử swap với `thumbnail_url`
- Nếu vẫn không hợp lệ → **skip video đó** (return null)
- Filter out null videos khi render

### 2. **Không auto-convert nữa**
Đã xóa logic auto-convert vì:
- Convert có thể tạo URL sai (file không tồn tại)
- Backend cần fix đúng từ đầu

## 🛠 CÁCH DEBUG (Làm theo từng bước):

### Bước 1: Kiểm tra database
Mở MongoDB và chạy:
```javascript
// Tìm video bị lỗi
db.videos.findOne({ _id: ObjectId("6952a65e79322f1a556ea25a") })

// Xem video_url và thumbnail_url
```

**Kỳ vọng:**
```json
{
  "_id": "6952a65e79322f1a556ea25a",
  "video_url": "https://res.cloudinary.com/.../video/upload/.../videos/xxx.mp4",  // ✅ Video
  "thumbnail_url": "https://res.cloudinary.com/.../image/upload/.../thumbnails/xxx.png"  // ✅ Thumbnail
}
```

**Nếu sai:**
```json
{
  "video_url": "https://res.cloudinary.com/.../image/upload/.../thumbnails/xxx.png",  // ❌ Đây là thumbnail!
  "thumbnail_url": "..."
}
```

### Bước 2: Kiểm tra Cloudinary Dashboard
1. Đăng nhập https://cloudinary.com
2. Vào Media Library
3. Tìm file: `videos/momp0ev0tvbzr5w6dzaj`
4. Kiểm tra:
   - ✅ File có tồn tại không?
   - ✅ URL chính xác là gì?
   - ✅ Resource type là "video" hay "image"?

### Bước 3: Test upload video mới
1. Upload video mới từ `/upload`
2. Mở Console (F12) 
3. Xem response:
```javascript
// Response từ /api/upload/video
{
  "success": true,
  "data": {
    "video": {
      "url": "https://res.cloudinary.com/.../video/upload/..." // ✅ Video URL
    },
    "thumbnail": {
      "url": "https://res.cloudinary.com/.../image/upload/..." // ✅ Thumbnail URL
    }
  }
}
```
4. Xem request khi tạo post:
```javascript
// POST /api/posts
{
  "video_url": "...",  // Phải là video URL!
  "thumbnail_url": "..."
}
```

### Bước 4: Console logging
Khi load trang, check console:
```
Invalid video URL detected for video: 6952a65e79322f1a556ea25a https://...
Skipping video with invalid URL: 6952a65e79322f1a556ea25a
```

## 🔧 CÁCH FIX:

### Option 1: Fix từng video trong database (Recommended)
```javascript
// Connect MongoDB
const video = db.videos.findOne({ _id: ObjectId("6952a65e79322f1a556ea25a") });

// Check URL
console.log("Current video_url:", video.video_url);

// Nếu video_url là thumbnail, cần tìm video URL thật
// Hoặc re-upload video đó
```

### Option 2: Re-upload tất cả videos
- Xóa videos cũ
- Upload lại từ đầu
- Đảm bảo backend logic đúng

### Option 3: Fix backend (Nếu cần)
Kiểm tra file: `backend/src/app/(studio)/upload/page.jsx` line 441:
```javascript
postData.video_url = urls[0].url;  // Đảm bảo đây là video URL
postData.thumbnail_url = urls[0].thumbnail || null;  // Đây là thumbnail URL
```

## 📋 Checklist:
- [ ] Kiểm tra database: video_url có đúng không?
- [ ] Kiểm tra Cloudinary: file video có tồn tại không?
- [ ] Test upload video mới: có lỗi không?
- [ ] Check console warnings: videos nào bị skip?
- [ ] Fix database hoặc re-upload videos lỗi

## 🎯 Kết quả mong đợi:
- ✅ Videos hợp lệ sẽ load được
- ✅ Videos không hợp lệ sẽ bị skip (không crash app)
- ✅ Console sẽ log rõ videos nào bị lỗi và tại sao
