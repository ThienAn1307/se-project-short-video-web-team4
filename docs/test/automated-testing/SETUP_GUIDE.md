# Hướng Dẫn Thiết Lập và Chạy Automated Tests với Katalon Studio

## Mục Lục
1. [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
2. [Cài Đặt Katalon Studio](#cài-đặt-katalon-studio)
3. [Tạo Katalon Project](#tạo-katalon-project)
4. [Import Test Scripts](#import-test-scripts)
5. [Cấu Hình Test Objects](#cấu-hình-test-objects)
6. [Chạy Test Cases](#chạy-test-cases)
7. [Xem Test Reports](#xem-test-reports)
8. [Troubleshooting](#troubleshooting)

---

## Yêu Cầu Hệ Thống

### Phần Mềm Cần Thiết
- **Katalon Studio:** Version 8.x hoặc 9.x
- **Java JDK:** Version 8 hoặc 11
- **Web Browsers:**
  - Google Chrome (khuyến nghị)
  - Firefox
  - Edge
- **Application Under Test:**
  - Frontend chạy tại: http://localhost:3000
  - Backend API chạy tại: http://localhost:5000

### Hệ Điều Hành
- Windows 10/11
- macOS 10.15+
- Linux (Ubuntu 18.04+)

### Test Data
- Username: `testuser`
- Password: `Test@123`
- User phải được tạo trong database trước khi chạy test

---

## Cài Đặt Katalon Studio

### Bước 1: Download Katalon Studio

1. Truy cập: https://www.katalon.com/download/
2. Chọn phiên bản phù hợp với hệ điều hành
3. Click **Download** (có thể cần đăng ký tài khoản miễn phí)

### Bước 2: Cài Đặt

**Windows:**
```powershell
# Extract file zip đã download
# Double-click Katalon_Studio.exe để chạy
```

**macOS:**
```bash
# Mở file .dmg đã download
# Kéo Katalon Studio vào thư mục Applications
```

**Linux:**
```bash
# Extract tar.gz file
tar -xvf Katalon_Studio_Linux_64-*.tar.gz

# Run Katalon Studio
cd Katalon_Studio_Linux_64-*
./katalon
```

### Bước 3: Kích Hoạt License

1. Mở Katalon Studio
2. Đăng nhập bằng tài khoản Katalon
3. Chọn **Free License** (đủ cho project này)

---

## Tạo Katalon Project

### Bước 1: Tạo Project Mới

1. Mở Katalon Studio
2. Click **File > New > Project**
3. Điền thông tin:
   - **Project Name:** `ShortVideoWebAutomation`
   - **Type:** Web
   - **Location:** Chọn thư mục lưu project
4. Click **OK**

### Bước 2: Cấu Trúc Project

Katalon sẽ tạo cấu trúc như sau:

```
ShortVideoWebAutomation/
├── Object Repository/
├── Test Cases/
├── Test Suites/
├── Data Files/
├── Keywords/
├── Checkpoints/
├── Test Listeners/
├── Reports/
└── Profiles/
```

---

## Import Test Scripts

### Phương Án 1: Import Từ File Groovy

1. **Copy test scripts** từ thư mục `docs/test/automated-testing/scripts/` trong project
2. **Tạo Test Cases trong Katalon:**

#### Tạo Common Test Case

1. Right-click **Test Cases** folder
2. Chọn **New > Test Case**
3. Name: `Common/LoginAsTestUser`
4. Click **OK**
5. Switch sang tab **Script**
6. Copy nội dung từ file `Common_LoginAsTestUser.groovy`
7. Paste vào và **Save** (Ctrl+S)

#### Tạo Authentication Test Cases

1. Right-click **Test Cases** folder
2. Chọn **New > Folder**
3. Name: `Authentication`
4. Tạo 2 test cases:
   - `TC01_LoginSuccess` (copy từ `TC01_LoginSuccess.groovy`)
   - `TC02_LoginFailed_WrongPassword` (copy từ `TC02_LoginFailed_WrongPassword.groovy`)

#### Tạo Profile Test Cases

1. Right-click **Test Cases** folder
2. Chọn **New > Folder**
3. Name: `Profile`
4. Tạo 2 test cases:
   - `TC03_ViewUserProfile` (copy từ `TC03_ViewUserProfile.groovy`)
   - `TC04_UpdateUserProfile` (copy từ `TC04_UpdateUserProfile.groovy`)

### Phương Án 2: Sử Dụng Katalon Recorder

1. **Cài đặt Katalon Recorder extension** cho Chrome
2. **Record test steps:**
   - Mở Chrome và navigate đến http://localhost:3000/login
   - Click icon Katalon Recorder
   - Click **Record**
   - Thực hiện các bước test thủ công
   - Click **Stop**
3. **Export to Katalon Studio:**
   - Click **Export**
   - Chọn format **Katalon Studio**
   - Save và import vào project

---

## Cấu Hình Test Objects

### Bước 1: Tạo Object Repository

Test Objects là các elements trên web page mà test sẽ tương tác.

#### Tạo LoginPage Objects

1. Right-click **Object Repository**
2. Chọn **New > Folder**
3. Name: `LoginPage`
4. Tạo các objects sau:

**txt_PageTitle:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>txt_PageTitle</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//h1[contains(text(),'Đăng nhập vào TopTop')]</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>h1.text-2xl.font-extrabold</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

**input_Username:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>input_Username</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//input[@id='username']</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>#username</value>
      </entry>
   </selectorCollection>
   <selectorMethod>CSS</selectorMethod>
</WebElementEntity>
```

**input_Password:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>input_Password</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//input[@id='password']</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>#password</value>
      </entry>
   </selectorCollection>
   <selectorMethod>CSS</selectorMethod>
</WebElementEntity>
```

**btn_Login:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>btn_Login</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//button[@type='submit']</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>button[type='submit']</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

**div_ErrorMessage:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>div_ErrorMessage</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//div[contains(@class, 'text-red-600')]</value>
      </entry>
      <entry>
         <key>CSS</key>
         <value>div.text-red-600.font-semibold</value>
      </entry>
   </selectorCollection>
   <selectorMethod>CSS</selectorMethod>
</WebElementEntity>
```

### Bước 2: Sử Dụng Spy Web Utility

Katalon cung cấp công cụ **Spy Web** để tự động tạo test objects:

**Cho LoginPage:**
1. Click **Spy Web** icon trên toolbar
2. Nhập URL: `http://localhost:3000/login`
3. Click **Start**
4. Browser sẽ mở, hover và click vào element cần capture
5. Katalon sẽ tự động detect selectors
6. Click **Add to Object Repository**
7. Đặt tên và save

**Cho Sidebar (sau khi login):**
1. Login vào ứng dụng thủ công trước
2. Sử dụng Spy Web tại `http://localhost:3000/`
3. Capture các elements trong sidebar:
   - Link "Đã theo dõi" (Following menu)
   - Button "Đăng xuất" (Logout button)
   - Link "Hồ sơ" (Profile menu)

### Bước 3: Tạo Sidebar/HomePage Objects

Tạo folder **Sidebar** trong Object Repository để verify login thành công:

**link_FollowingMenu:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>link_FollowingMenu</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//a[@href='/following']</value>
      </entry>
      <entry>
         <key>XPATH</key>
         <value>//nav//a[contains(text(), 'Đã theo dõi')]</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

**btn_Logout:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>btn_Logout</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//button[.//span[contains(text(), 'Đăng xuất')]]</value>
      </entry>
      <entry>
         <key>XPATH</key>
         <value>//button[contains(@class, 'logout')]</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

**link_ProfileMenu:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<WebElementEntity>
   <name>link_ProfileMenu</name>
   <tag></tag>
   <selectorCollection>
      <entry>
         <key>XPATH</key>
         <value>//nav//a[contains(@href, '/profile/')]</value>
      </entry>
      <entry>
         <key>XPATH</key>
         <value>//nav//span[contains(text(), 'Hồ sơ')]</value>
      </entry>
   </selectorCollection>
   <selectorMethod>XPATH</selectorMethod>
</WebElementEntity>
```

### Bước 4: Tạo ProfilePage và EditProfilePage Objects

Tương tự, tạo các objects cho ProfilePage và EditProfilePage theo mẫu trong báo cáo.

---

## Chạy Test Cases

### Chạy Single Test Case

1. **Open test case** từ Test Cases folder
2. Click **Run** button (▶️) trên toolbar
3. Hoặc nhấn **Ctrl+Shift+A**
4. Chọn browser (Chrome recommended)
5. Test sẽ chạy tự động

### Chạy Test Suite

#### Tạo Test Suite

1. Right-click **Test Suites** folder
2. Chọn **New > Test Suite**
3. Name: `Automated_Test_Suite`
4. Click **OK**

#### Add Test Cases vào Suite

1. Open test suite vừa tạo
2. Click **Add** button
3. Chọn các test cases:
   - `Authentication/TC01_LoginSuccess`
   - `Authentication/TC02_LoginFailed_WrongPassword`
   - `Profile/TC03_ViewUserProfile`
   - `Profile/TC04_UpdateUserProfile`
4. Click **OK**

#### Run Test Suite

1. Click **Run** button
2. Chọn browser
3. Katalon sẽ chạy tất cả test cases theo thứ tự

### Command Line Execution

```bash
# Windows
katalon -noSplash -runMode=console ^
  -projectPath="C:\path\to\ShortVideoWebAutomation\ShortVideoWebAutomation.prj" ^
  -testSuitePath="Test Suites/Automated_Test_Suite" ^
  -browserType="Chrome" ^
  -reportFolder="Reports" ^
  -reportFileName="TestReport"

# macOS/Linux
katalon -noSplash -runMode=console \
  -projectPath="/path/to/ShortVideoWebAutomation/ShortVideoWebAutomation.prj" \
  -testSuitePath="Test Suites/Automated_Test_Suite" \
  -browserType="Chrome" \
  -reportFolder="Reports" \
  -reportFileName="TestReport"
```

---

## Xem Test Reports

### Katalon Studio UI

1. Sau khi test chạy xong, click tab **Test Explorer**
2. Expand **Reports** folder
3. Double-click report mới nhất
4. Katalon sẽ hiển thị:
   - Tổng quan test results
   - Chi tiết từng test case
   - Screenshots
   - Logs

### HTML Report

1. Navigate đến thư mục project
2. Mở `Reports/` folder
3. Tìm file `report.html`
4. Mở bằng browser
5. Report hiển thị:
   - Test suite summary
   - Pass/Fail status
   - Execution time
   - Screenshots
   - Error messages

### Export Report

1. Open report trong Katalon
2. Click **Export**
3. Chọn format:
   - PDF
   - HTML
   - CSV
4. Save vào location mong muốn

---

## Troubleshooting

### 1. "Element not found" Error

**Nguyên nhân:** Selector không đúng hoặc page chưa load xong

**Giải pháp:**
```groovy
// Thêm wait time
WebUI.waitForElementPresent(findTestObject('YourObject'), 10)

// Hoặc delay
WebUI.delay(2)

// Sử dụng FailureHandling
WebUI.verifyElementPresent(findTestObject('YourObject'), 5, FailureHandling.OPTIONAL)
```

### 2. Test Chạy Quá Nhanh

**Giải pháp:**
```groovy
// Thêm delay giữa các steps
WebUI.delay(1) // 1 second

// Hoặc set global execution delay
// Project > Settings > Execution > Default wait time
```

### 3. Application Chưa Chạy

**Lỗi:** `Connection refused` hoặc `Cannot navigate to URL`

**Giải pháp:**
```bash
# Đảm bảo frontend đang chạy
cd src/frontend
npm run dev

# Đảm bảo backend đang chạy
cd src/backend
npm start
```

### 4. User Không Tồn Tại

**Giải pháp:**
```bash
# Tạo test user trong database
# Hoặc chạy seeder script
cd src/backend
npm run seed
```

### 5. Browser Driver Issues

**Lỗi:** `ChromeDriver` hoặc `GeckoDriver` not found

**Giải pháp:**
1. Katalon tự động download drivers
2. Nếu lỗi, update Katalon Studio
3. Hoặc download driver thủ công:
   - ChromeDriver: https://chromedriver.chromium.org/
   - GeckoDriver: https://github.com/mozilla/geckodriver/releases

### 6. Screenshots Không Lưu

**Giải pháp:**
```groovy
// Tạo thư mục Reports/Screenshots trước
// Hoặc sử dụng absolute path
WebUI.takeScreenshot('C:/Users/YourName/Reports/Screenshots/test.png')
```

---

## Best Practices

### 1. Sử Dụng Page Object Model

Tách riêng test logic và page elements:
```groovy
// Object Repository chứa elements
// Test Cases chứa test logic
```

### 2. Reuse Common Actions

```groovy
// Tạo custom keywords cho actions thường dùng
// Keywords/common/LoginKeyword.groovy
class LoginKeyword {
    @Keyword
    def login(String username, String password) {
        WebUI.setText(findTestObject('LoginPage/input_Username'), username)
        WebUI.setText(findTestObject('LoginPage/input_Password'), password)
        WebUI.click(findTestObject('LoginPage/btn_Login'))
    }
}
```

### 3. Data-Driven Testing

```groovy
// Sử dụng Excel/CSV cho test data
// Data Files/TestUsers.xlsx
// Bind data trong test case
```

### 4. Proper Assertions

```groovy
// Luôn verify expected results
WebUI.verifyElementPresent(object, timeout)
WebUI.verifyElementText(object, expectedText)
WebUI.verifyElementAttributeValue(object, attribute, value, timeout)
```

### 5. Clean Up

```groovy
// Luôn đóng browser sau test
try {
    // test steps
} finally {
    WebUI.closeBrowser()
}
```

---

## Tài Liệu Tham Khảo

- **Katalon Documentation:** https://docs.katalon.com/
- **Katalon Community:** https://forum.katalon.com/
- **WebUI Keywords:** https://docs.katalon.com/katalon-studio/docs/web-ui-keywords.html
- **Test Object Repository:** https://docs.katalon.com/katalon-studio/docs/manage-test-object.html

---

## Liên Hệ Hỗ Trợ

Nếu gặp vấn đề khi setup hoặc chạy tests:
1. Xem lại phần Troubleshooting
2. Check Katalon logs: `<project>/Logs/`
3. Tham khảo Katalon Community Forum
4. Liên hệ team lead của project

---

**Version:** 1.0  
**Last Updated:** January 11, 2026  
**Author:** Team 4
