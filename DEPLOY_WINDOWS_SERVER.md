# Hướng dẫn triển khai bảo mật lên Windows Server

Thư mục đóng gói `dist-server/` chứa:
- `server.jsc`: Toàn bộ mã nguồn Backend Node.js đã được biên dịch thành **V8 Bytecode nhị phân** (không chứa file `.js` mã nguồn đọc được của server).
- `index.cjs`: Bộ khởi chạy `bytenode` + `server.jsc`.
- `public/`: Mã nguồn Frontend (`index.html`, `admin/index.html`, CSS và JS đã **bundle + minify + obfuscate mạnh**, không có comment, không có source map, không có thông tin Firebase).
- `package.json`: Danh sách thư viện chạy production.
- `.env.example`, `ecosystem.config.cjs`, `web.config`, `start-server.bat`, thư mục `secrets/`.

> **Lưu ý quan trọng về `bytenode` (.jsc):** File `server.jsc` gắn với đúng phiên bản Node.js (`v18.19.0`, Windows x64) lúc biên dịch. Trên Windows Server cần cài **đúng Node.js v18.19.0 (x64)** hoặc chạy `npm run build` trực tiếp trên server nếu dùng phiên bản Node khác.

---

## Bước 1: Tạo Firebase Service Account & khóa Realtime Database Rules

1. Vào **Firebase Console → Project Settings → Service accounts → Generate new private key** để tải file JSON Service Account.
2. Đổi tên file tải về thành `serviceAccountKey.json` và chép vào `dist-server\secrets\serviceAccountKey.json` (tuyệt đối không để trong `public/` hay commit lên Git).
3. Triển khai Realtime Database Rules đã khóa toàn bộ truy cập trực tiếp từ trình duyệt:
   ```powershell
   firebase deploy --only database --project to-do-list-9fdd5
   ```
   File `database.rules.json` mới đặt `.read: false` và `.write: false` toàn cục — chỉ Backend Node.js dùng Service Account mới có quyền đọc/ghi.

---

## Bước 2: Chuẩn bị thư mục chạy trên Windows Server

1. Chỉ copy **duy nhất** thư mục `dist-server\` lên server (ví dụ `C:\Apps\ToDoList\`). **Không** copy `.git`, `server/src/`, `BK_*.json`, `script.js`, `admin/admin.js`, hay các file `.md`.
2. Trên Windows Server, mở PowerShell tại `C:\Apps\ToDoList\` và cài dependency production:
   ```powershell
   npm install --omit=dev
   ```
3. Tạo file `.env` từ `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Tạo `SESSION_SECRET` ngẫu nhiên mạnh:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
5. Mở `.env` và điền:
   - `SESSION_SECRET`: chuỗi vừa tạo ở trên.
   - `FIREBASE_WEB_API_KEY`: Web API Key trong Firebase Console → Project Settings → General (chỉ lưu ở `.env` phía server để xác thực Super Admin).
   - `FIREBASE_SERVICE_ACCOUNT_PATH=./secrets/serviceAccountKey.json`
   - `HOST=127.0.0.1` (nếu đứng sau IIS Reverse Proxy) hoặc `0.0.0.0` (nếu chạy trực tiếp port).
   - `COOKIE_SECURE=true` (nếu truy cập qua HTTPS; để `auto` nếu dùng HTTP nội bộ/qua IIS HTTPS).
   - `RECORDING_API_BASE_URL`: URL API ghi âm, mặc định `https://172.16.20.254:8088/openapi/v1.0`.
   - `RECORDING_USERNAME` và `RECORDING_PASSWORD`: Client ID / Secret của API ghi âm (chỉ lưu trong `.env`, không đưa vào frontend).
   - `RECORDING_TLS_REJECT_UNAUTHORIZED=false`: dùng cho chứng chỉ nội bộ tự ký; đặt `true` khi API có chứng chỉ hợp lệ.

## Cấu hình Firebase trên Vercel

Vercel không dùng file `serviceAccountKey.json`. Trong **Vercel → Project → Settings → Environment Variables**, tạo:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: nội dung JSON Service Account hoặc chuỗi Base64 của file JSON.
- `FIREBASE_DATABASE_URL`: `https://to-do-list-9fdd5-default-rtdb.firebaseio.com`
- `FIREBASE_STORAGE_BUCKET`: `to-do-list-9fdd5.firebasestorage.app`
- `SESSION_SECRET`: chuỗi ngẫu nhiên dài (ít nhất 32 ký tự).
- `COOKIE_SECURE=true`
- `TRUST_PROXY=1`
- `FIREBASE_WEB_API_KEY`: Web API Key nếu dùng đăng nhập Super Admin.

Sau khi thêm biến, chọn **Redeploy** để deployment mới nhận cấu hình. Không commit file Service Account hoặc giá trị secret vào Git.

---

## Bước 3: Chạy nền trên Windows Server (PM2)

```powershell
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
```

Kiểm tra server sống:
```powershell
curl http://127.0.0.1:3000/health
```
Kết quả mong đợi: `{"status":"ok","firebaseReady":true}`.

---

## Bước 4: Cấu hình IIS Reverse Proxy + HTTPS (Khuyên dùng)

1. Cài **IIS URL Rewrite** và **Application Request Routing (ARR)** trên Windows Server.
2. Trong IIS Manager → Server Node → **Application Request Routing Cache** → **Server Proxy Settings** → tick **Enable proxy** (và tắt Response Buffering hoặc giữ SSE hoạt động mượt).
3. Tạo IIS Site mới trỏ vào thư mục rỗng hoặc thư mục chứa `web.config` (khuyên dùng một thư mục proxy riêng chỉ có `web.config`, không trỏ trực tiếp vào `C:\Apps\ToDoList\secrets\`).
4. Gắn chứng chỉ SSL (HTTPS) trên Binding của IIS Site để bảo vệ mật khẩu, mã PIN và cookie phiên `HttpOnly`.
5. Trong Windows Firewall, chỉ mở port `443` (HTTPS), **không** mở port `3000` ra ngoài Internet.
