# Quản lý công việc

Ứng dụng web quản lý công việc theo lịch, lưu dữ liệu trên Firebase và có giao diện quản trị người dùng, công việc cùng nhật ký hệ thống.

## Ngôn ngữ và công nghệ

- **HTML5**: cấu trúc giao diện chính và trang quản trị.
- **CSS3**: giao diện, bố cục và kiểu hiển thị.
- **JavaScript (ES modules)**: xử lý giao diện, lịch, dữ liệu và các thao tác quản trị.
- **Firebase JavaScript SDK 10.7.1**:
  - **Realtime Database**: lưu dữ liệu ứng dụng và nhật ký.
  - **Cloud Storage**: lưu trữ tệp.
- **Firebase Cloud Functions (Node.js 20)**: phân giải link chia sẻ ImgBB sang URL ảnh trực tiếp.
- **SheetJS (xlsx 0.18.5)** và **ExcelJS (4.4.0)**: hỗ trợ xử lý bảng tính Excel.
- Thư viện Firebase và Excel phía trình duyệt được tải từ CDN; mã nguồn trang web không có bước build.

## Tính năng chính

- Đăng nhập bằng mã PIN và quản lý công việc theo lịch.
- Thành viên, Phòng Ban và Admin đăng nhập ứng dụng chính bằng mã nhân viên/PIN; chỉ Super Admin cần Firebase Email/Password.
- Trang quản trị chỉ dành cho Super Admin đã được cấp UID trong `adminAccess`.
- Lưu và cập nhật dữ liệu ứng dụng trên Firebase Realtime Database.
- Hỗ trợ lưu trữ tệp qua Firebase Storage.
- Admin có thể sắp xếp thứ tự công việc trong danh sách từng ngày; thứ tự được lưu trên Firebase.
- Trang quản trị để quản lý người dùng, công việc và xem nhật ký chỉnh sửa/đăng nhập. Nhật ký chỉnh sửa ghi nhận các thao tác công việc phát sinh từ khi tính năng được triển khai.
- Hỗ trợ xử lý dữ liệu bảng tính Excel.
- Nhật ký thiết bị có thể nhập ảnh từ hyperlink hoặc công thức `HYPERLINK()` trong Excel; khi thêm/sửa nhật ký có thể tải ảnh, dán ảnh hoặc dán URL ảnh trực tiếp.
- Link trang chia sẻ ImgBB (`ibb.co/...`) được phân giải bằng Firebase Function giới hạn domain và hiển thị bằng URL ảnh gốc. Triển khai hàm bằng `firebase deploy --only functions:resolveImgBbImageUrl --project YOUR_FIREBASE_PROJECT_ID`; Cloud Functions có thể yêu cầu bật billing.
- Lịch NB - IT nhận diện mã `TL` (trực lễ) khi nhập Excel và hiển thị riêng trên lịch.

## Cấu trúc thư mục

| Tệp | Mô tả |
| --- | --- |
| `index.html` | Giao diện ứng dụng chính. |
| `style.css` | Kiểu giao diện dùng chung. |
| `script.js` | Logic ứng dụng chính và thao tác dữ liệu. |
| `firebase.js` | Khởi tạo Firebase và xuất các dịch vụ được sử dụng. |
| `login-log.js` | Ghi nhật ký đăng nhập lên Firebase. |
| `functions/index.js` | Cloud Function giới hạn link đầu vào ở domain ImgBB để đổi share link thành direct image URL. |
| `functions/package.json` | Khai báo môi trường Node.js và dependency của Cloud Functions. |
| `admin/index.html` | Giao diện quản trị. |
| `admin/admin.css` | Kiểu giao diện quản trị. |
| `admin/admin.js` | Logic quản trị và thao tác dữ liệu. |
| `firebase.json` | Trỏ Firebase CLI tới tệp Realtime Database Rules. |
| `database.rules.json` | Rules cho dữ liệu ứng dụng, whitelist Admin và nhật ký. |
| `COMMENTS_GUIDE.md` | Hướng dẫn quy ước chú thích trong mã nguồn. |
| Các tệp backup JSON | Dữ liệu xuất/backup Firebase; không phải mã nguồn chạy của ứng dụng. |

## Chạy ứng dụng

1. Cấu hình thông tin Firebase của dự án trong `firebase.js`.
2. Trong Firebase Console, bật **Authentication → Sign-in method → Email/Password** cho Super Admin.
3. Tạo tài khoản Email/Password của Super Admin trong **Authentication → Users**. Tạo nút `adminAccess/{UID}` trong Realtime Database với `enabled: true`, `userId` bằng khóa hồ sơ Super Admin trong `users`, và `role: "superadmin"`. Không cấp quyền này từ client; Rules từ chối client ghi `adminAccess`.
4. Chọn đúng Firebase project và triển khai Realtime Database Rules:
   ```powershell
   firebase deploy --only database --project YOUR_FIREBASE_PROJECT_ID
   ```
5. Để hiển thị link trang chia sẻ ImgBB (`ibb.co/...`), triển khai Cloud Function. Cloud Functions có thể yêu cầu bật billing cho Firebase project:
   ```powershell
   firebase deploy --only functions:resolveImgBbImageUrl --project YOUR_FIREBASE_PROJECT_ID
   ```
6. Trong **Authentication → Settings → Authorized domains**, thêm domain nơi triển khai ứng dụng (ví dụ `localhost` khi chạy local).
7. Mở ứng dụng từ máy chủ web hoặc HTTPS; không mở trực tiếp bằng `file://` vì ứng dụng sử dụng ES modules.
8. Truy cập `index.html` để dùng ứng dụng chính; trang quản trị chỉ dành cho Super Admin ở `admin/index.html`.
9. Super Admin có thể xóa nhật ký đăng nhập và nhật ký chỉnh sửa theo ngày hiện tại, tuần hiện tại (Thứ Hai–Chủ Nhật), tháng hiện tại theo giờ Việt Nam hoặc xóa toàn bộ. Thao tác yêu cầu xác nhận và chỉ hoạt động khi Rules mới trong `database.rules.json` đã được triển khai.

Phần giao diện web không có lệnh `npm run` hoặc bước build. Cloud Functions dùng dependency trong `functions/package.json`; cần cài bằng `npm install` trong thư mục `functions` trước khi triển khai. Cần có kết nối Internet để tải Firebase SDK và các thư viện Excel từ CDN.

## Lưu ý bảo mật

Cấu hình Firebase ở phía trình duyệt không phải thông tin bí mật; việc mã hóa Base64 trong `firebase.js` chỉ làm mờ nội dung, không bảo vệ khóa hay dữ liệu. Hãy cấu hình Firebase Security Rules để giới hạn quyền đọc/ghi đúng theo yêu cầu. Không xem mã PIN hoặc kiểm soát giao diện phía trình duyệt là cơ chế phân quyền an toàn thay cho bảo vệ ở Firebase.

Thành viên, Phòng Ban và Admin thường đăng nhập vào ứng dụng chính bằng mã nhân viên/PIN. Chỉ Super Admin dùng Email/Password Firebase; tài khoản này phải được ánh xạ bằng `adminAccess/{UID}` để mở trang quản trị và nhật ký.

Nhật ký chỉnh sửa lưu các thao tác thêm, cập nhật, đổi trạng thái, xóa, nhân bản, nhập và sắp xếp công việc trực tiếp vào Realtime Database từ ứng dụng. Rules cho phép client tạo log để hỗ trợ luồng đăng nhập PIN (không dùng Firebase Auth), nhưng chỉ Super Admin đã được whitelist mới đọc hoặc xóa log. Vì vậy nội dung log do client gửi không phải bằng chứng kiểm toán chống giả mạo; muốn xác thực danh tính và chống sửa log cần chuyển tài khoản PIN sang Firebase Auth hoặc dùng backend tin cậy. Nhật ký không được tạo ngược cho dữ liệu cũ và trang Admin xem tối đa 200 sự kiện mới nhất.

**Giới hạn của Rules hiện tại:** để giữ quyền truy cập cũ theo phạm vi đã chọn, các nhánh dữ liệu ứng dụng như `users`, `tasks`, lịch và `accessRequests` vẫn được cấu hình đọc/ghi công khai. `loginLogs` cho phép ghi công khai để giữ luồng đăng nhập PIN hiện tại, nhưng chỉ Admin đã xác thực mới được đọc. Do đó thay đổi này khóa trang Admin và nhật ký chỉnh sửa, **không bảo vệ dữ liệu công việc/người dùng khỏi truy cập công khai**. Cần thiết kế lại quyền các nhánh ứng dụng riêng trước khi triển khai nếu muốn bảo mật toàn bộ dữ liệu.

Các thao tác duyệt/chặn và kiểm tra phiên hiện được thực thi ở phía trình duyệt. Chúng giúp kiểm soát luồng giao diện nhưng **không phải cơ chế bảo mật có thể chống sửa mã hoặc gọi trực tiếp Firebase API**. Không cấp quyền đọc dữ liệu nhạy cảm dựa trên trạng thái mà client tự khai báo.
