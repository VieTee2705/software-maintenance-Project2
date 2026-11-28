# Kịch Bản Quay Video Demo Kiểm Thử Sau Bảo Trì (`QLThuVien`)

Mục tiêu: Quay gọn trong **5–7 phút**, dùng **Trình duyệt + Postman** là chính (chỉ dùng Terminal cho `npm test`, `mongosh` và xem log).

---

## Bước 0: Chuẩn bị trước khi bấm quay (không cần quay đoạn này)

1. Khởi động Backend & Frontend ở 2 terminal:
   ```powershell
   # Terminal 1 - Backend (cổng 3000)
   cd backend
   npm run seed
   npm start
   ```
   ```powershell
   # Terminal 2 - Frontend (cổng 3110)
   cd frontend
   npm run dev
   ```
2. Mở **Postman** → bấm **Import** → chọn file `QLThuVien_Postman_Collection.json` (tất cả biến `{{baseUrl}}`, `{{dgToken}}`, `{{adminToken}}`, `{{rejectedId}}` đã cấu hình tự động).
3. Mở **Trình duyệt**: `http://localhost:3110` và 1 tab `http://localhost:3000/api-docs`.

Tài khoản mẫu:
- **Độc giả:** `DG001` / `123456`
- **Thủ thư:** `NV002` / `staff12345`
- **Admin:** `NV001` / `admin12345`

---

## Cảnh 1: Chạy test tự động & xem `TestReport2` (~30 giây)

1. Mở Terminal chạy:
   ```powershell
   cd backend
   npm test
   ```
2. Quay rõ kết quả **`42 Passed / 0 Failed`** và mở nhanh `TestReport2.md` (tỷ lệ Pass từ 25/42 → 42/42).

---

## Cảnh 2: Demo trên Giao diện Web (~2.5 phút)

1. **Đăng nhập & Chặn quyền (`ADP-01`):**
   - Vào `http://localhost:3110/dangnhap` → đăng nhập `DG001` / `123456`.
   - Mở `F12 → Application → Local Storage` → chỉ vào `token` JWT đã lưu.
   - Gõ URL `http://localhost:3110/admin/quanlysach` → bị Route Guard chặn và đẩy về `/`.

2. **Mượn – Duyệt – Trả & Tự động trừ/cộng tồn kho (`COR-01`):**
   - Mở sách **Đắc Nhân Tâm (`S001`)** (đang còn **12 quyển**) → thêm **2 quyển** vào giỏ → gửi yêu cầu mượn.
   - **Đăng xuất** → đăng nhập Thủ thư `NV002` / `staff12345`.
   - Vào **Quản trị → Quản Lý Mượn Trả** (`/admin/muonsach`) → bấm **Duyệt**.
   - Vào **Quản lý Đầu Sách** (`/admin/quanlysach`) → `S001` giảm còn **10 quyển**.
   - Quay lại `/admin/muonsach` bấm **Xác nhận trả** → quay lại `/admin/quanlysach` thấy `S001` cộng trả lại **12 quyển**.

3. **Sửa sách kèm đổi ảnh bìa (`COR-04`):**
   - Tại `/admin/quanlysach`, bấm **Sửa** 1 đầu sách → chọn ảnh mới → **Cập Nhật Sách** → bấm `F5` xác nhận ảnh mới giữ nguyên.

4. **Lọc độc giả & Xuất Excel/CSV (`COR-02`, `PRF-02`):**
   - Vào `/admin/docgia`, gõ `Anh` → bấm **Tìm** → lọc đúng `Lê Minh Anh (DG001)`.
   - Quay lại `/admin/muonsach` → chỉ vào box **Phiếu quá hạn / Top sách mượn** → bấm **Xuất Excel** và mở file `.xlsx` vừa tải.

---

## Cảnh 3: Test API bằng Postman (~2.5 phút)

Mở **Postman**, bấm **Send** lần lượt các request từ **1 → 12** trong Collection `QLThuVien - Test Sau Bao Tri (Postman)`:

1. **Req 1 (`ADP-01`):** `DELETE /api/v1/sach/000...` (không token) → trả **401 Unauthorized**.
2. **Req 2 & 3 (`ADP-01`):** `POST /api/v1/auth/login` với `DG001` và `NV001` → **200 OK**, trả JWT `token` (tự lưu vào collection variable).
3. **Req 4 (`ADP-01`):** `GET /api/v1/docgia` bằng token `DG001` → trả **403 Forbidden**.
4. **Req 5 (`ADP-01`):** `GET /api/v1/docgia` bằng token `NV001` → **200 OK**, không còn lộ trường `password`.
5. **Req 6 (`COR-02`):** `GET /api/sach?TenSach=Clean` → **200 OK**, trả về đúng `S007` (hết lỗi `TypeError`).
6. **Req 7 (`COR-03`):** `POST /api/v1/sach` trùng `MaSach: "S001"` → **409 Conflict** (không ghi đè dữ liệu cũ).
7. **Req 8 (`ADP-03` & `COR-03`):** `GET /api/v1/yeucaumuonsach` → **200 OK**, chỉ vào envelope `{ success, message, data, meta }`, header `X-API-Version: v1`, trường `camelCase` và `thongTinDocGia`/`thongTinSach` đã được populate (đồng thời tự lưu `rejectedId`).
8. **Req 9 (`PRF-03`):** `POST /api/v1/yeucaumuonsach` gửi `SoLuong: 10`, `NgayHenTra: "2020-01-01"` → **400 Bad Request**.
9. **Req 10 (`COR-01`):** `PUT /api/v1/yeucaumuonsach/{{rejectedId}}` chuyển `TuChoi -> DaDuyet` → **400 Bad Request**.
10. **Req 11 (`PRF-02`):** `GET /api/v1/thongke/overview` → **200 OK** (tổng hợp tồn kho, quá hạn, top sách).
11. **Req 12 (`PRV-01`):** `GET /api/muonsach` → **404** (đã loại bỏ module `TheoDoiMuonSach` trùng lặp).

---

## Cảnh 4: Kết thúc với MongoDB Index, Log, Swagger & Docker (~30 giây)

1. Trong Terminal chạy nhanh 3 lệnh kiểm tra phần hạ tầng:
   ```powershell
   # 1. Index MongoDB dùng IXSCAN (PRF-01)
   mongosh quanlythuvien --eval "printjson(db.saches.find({TenSach: /Code/}).explain('executionStats').queryPlanner.winningPlan)" --quiet

   # 2. Log tập trung (PRV-02)
   Get-Content backend/logs/audit.log -Tail 3

   # 3. Cấu hình Docker & Nginx (ADP-02)
   Get-ChildItem docker-compose.yml, .env.example, backend/Dockerfile, backend/.env.example, frontend/Dockerfile, frontend/nginx.conf
   ```
2. Chuyển sang tab trình duyệt **`http://localhost:3000/api-docs`** để show tài liệu OpenAPI/Swagger và kết thúc video.
