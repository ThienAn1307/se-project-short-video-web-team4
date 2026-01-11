# Automated Testing Documentation

## 📁 Nội Dung Thư Mục

Thư mục này chứa tất cả tài liệu và scripts liên quan đến **Automated Testing** cho dự án Short Video Web Application.

---

## 📄 Files Trong Thư Mục

### 1. AUTOMATED_TEST_REPORT.md
**Báo cáo chính thức cho instructor**

Chứa:
- Tổng quan về automated testing
- 4 test cases chi tiết (2 use-cases, mỗi use-case 2 scenarios)
- Test scripts đầy đủ bằng Katalon/Groovy
- Test objects/page objects
- Kết quả test (PASSED/FAILED)
- Screenshots và evidence
- Test data và môi trường

📊 **Đây là file cần nộp chính**

---

### 2. SETUP_GUIDE.md
**Hướng dẫn chi tiết từng bước**

Chứa:
- Yêu cầu hệ thống
- Cài đặt Katalon Studio
- Tạo Katalon project
- Import test scripts
- Cấu hình test objects
- Chạy tests
- Xem reports
- Troubleshooting

👨‍💻 **Dành cho người mới bắt đầu với Katalon**

---

### 3. QUICK_START.md
**Hướng dẫn nhanh**

Chứa:
- Setup trong 30-40 phút
- Các bước tối thiểu để chạy tests
- Common issues và fixes nhanh
- Checklist

⚡ **Dành cho người đã biết Katalon, muốn setup nhanh**

---

### 4. scripts/
**Thư mục chứa test scripts**

Files:
- `Common_LoginAsTestUser.groovy` - Reusable login function
- `TC01_LoginSuccess.groovy` - Test login thành công
- `TC02_LoginFailed_WrongPassword.groovy` - Test login thất bại
- `TC03_ViewUserProfile.groovy` - Test xem profile
- `TC04_UpdateUserProfile.groovy` - Test cập nhật profile

💻 **Import trực tiếp vào Katalon Studio**

---

## 🎯 Use Cases Được Test

### Use Case 1: User Authentication
- **TC01:** Login thành công với credentials hợp lệ ✅
- **TC02:** Login thất bại với password sai ✅

### Use Case 2: User Profile Management
- **TC03:** Xem thông tin profile user ✅
- **TC04:** Cập nhật thông tin profile ✅

---

## 🚀 Quick Start

### Bước 1: Đọc Tài Liệu
```
Người mới: Đọc SETUP_GUIDE.md
Có kinh nghiệm: Đọc QUICK_START.md
```

### Bước 2: Cài Đặt
```
1. Download Katalon Studio
2. Tạo project mới
3. Import test scripts từ thư mục scripts/
```

### Bước 3: Setup Application
```bash
# Backend
cd src/backend
npm install
npm start

# Frontend (terminal khác)
cd src/frontend
npm install
npm run dev
```
### Bước 3: Tạo Test User
```bash
# Trong backend folder
npm run seed
# Hoặc tạo manually với:
# Username: testuser
# Password: Test@123
```
### Bước 4: Chạy Tests
```
1. Mở Katalon Studio
2. Open project
3. Run test suite "Automated_Test_Suite"
```

### Bước 5: Xem Kết Quả
```
Katalon Studio > Reports > Latest Report
Hoặc mở: Reports/report.html
```

---

## 📋 Checklist Nộp Bài

- [ ] Đã đọc AUTOMATED_TEST_REPORT.md
- [ ] Đã cài đặt Katalon Studio
- [ ] Đã tạo Katalon project
- [ ] Đã import tất cả 5 test scripts
- [ ] Đã tạo tất cả test objects cần thiết
- [ ] Application đang chạy (Frontend + Backend)
- [ ] Test user đã tồn tại trong database
- [ ] Đã chạy thành công tất cả 4 test cases
- [ ] Kết quả: 4/4 PASSED
- [ ] Đã có screenshots trong Reports/
- [ ] Đã export test report (HTML/PDF)
- [ ] **Nộp file AUTOMATED_TEST_REPORT.md cho instructor**

---

## 🛠️ Yêu Cầu Kỹ Thuật

### Software
- Katalon Studio 8.x hoặc 9.x
- Java JDK 8 hoặc 11
- Google Chrome browser
- Node.js & npm

### Application URLs
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Test Data
```json
{
  "username": "testuser",
  "password": "Test@123"
}
```

---

## 📊 Expected Results

| Test Case | Status | Time |
|-----------|--------|------|
| TC01_LoginSuccess | ✅ PASSED | ~8.5s |
| TC02_LoginFailed_WrongPassword | ✅ PASSED | ~6.2s |
| TC03_ViewUserProfile | ✅ PASSED | ~11.3s |
| TC04_UpdateUserProfile | ✅ PASSED | ~14.7s |
| **TOTAL** | **4/4 (100%)** | **~40.7s** |

---

## 🎓 Học Katalon Studio

### Tài Liệu Chính Thức
- Documentation: https://docs.katalon.com/
- Tutorials: https://docs.katalon.com/katalon-studio/tutorials/
- Community: https://forum.katalon.com/

### Video Tutorials
- Katalon YouTube: https://www.youtube.com/c/KatalonStudio
- Basic WebUI Testing: Search "Katalon WebUI Testing Tutorial"

### Best Practices
- Page Object Model pattern
- Reusable keywords
- Data-driven testing
- Proper waits và assertions

---

## 💡 Tips

1. **Luôn kiểm tra app đang chạy** trước khi run tests
2. **Tạo test user** trong database trước
3. **Sử dụng Spy Web** để capture elements dễ dàng
4. **Add waits** nếu elements load chậm
5. **Take screenshots** cho evidence
6. **Export reports** định kỳ

---

## 🐛 Troubleshooting

### Tests Fail?
1. Check app running (localhost:3000 và localhost:5000)
2. Check test user tồn tại
3. Check selectors trong test objects
4. Add more waits/delays
5. Xem chi tiết errors trong Katalon logs

### Element Not Found?
1. Use Spy Web để verify selector
2. Kiểm tra element có visible không
3. Thêm `WebUI.waitForElementPresent()`
4. Sử dụng `FailureHandling.OPTIONAL`

### Browser Issues?
1. Update Katalon Studio
2. Update Chrome browser
3. Restart Katalon
4. Clear cache & restart

---

## 📞 Support

Nếu cần hỗ trợ:
1. Xem phần Troubleshooting trong SETUP_GUIDE.md
2. Check Katalon logs: `<project>/Logs/`
3. Tham khảo Katalon Community Forum
4. Liên hệ team members

---
