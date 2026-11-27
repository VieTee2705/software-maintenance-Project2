# Báo Cáo Kiểm Thử Sau Bảo Trì (TestReport2) — Hệ Thống `QLThuVien`

**Ngày thực hiện kiểm thử:** 27/11/2026  
**Môi trường kiểm thử:**
- Node.js `v26.13.1`, npm `11.20.0`, Express `5.1.0`, Mongoose `8.19.3`
- MongoDB `9.0.8` (cơ sở dữ liệu thử nghiệm `qlthuvien_test` trên cổng `27018`)
- Frontend Vite `7.2.6` + Vue `3.3.4` (`npm run build`)
- Bộ kiểm thử tự động: `backend/tests/runTests.mjs` (`npm test` trong thư mục `backend/`)

---

## 1. Tổng Hợp Kết Quả (Executive Summary)

| Chỉ số | Trước bảo trì (Baseline `07_TestCase.csv`) | Sau bảo trì (`TestReport2`) |
|---|---|---|
| **Tổng số Test Case** | 42 | 42 |
| **Số ca Đạt (Pass)** | 25 (59.52%) | **42 (100%)** |
| **Số ca Không đạt (Fail)** | 17 (40.48%) | **0 (0%)** |
| **Build Frontend (`vite build`)** | — | **Pass** (120 modules, 1.46s) |

> **Lưu ý phạm vi:** Toàn bộ 42 ca kiểm thử được thực thi bằng bộ kiểm thử tích hợp tự động (`backend/tests/runTests.mjs`) kết nối trực tiếp Express API và MongoDB `9.0.8` (kèm kiểm tra `explain('executionStats')`, tải tệp `.xlsx`/`.csv`, ghi log `logs/`, kiểm tra cấu hình Docker/Nginx và kiểm chứng logic/route guard của các thành phần Frontend Vue + `vite build`). Các thao tác nhấn giao diện trực quan trên trình duyệt chưa mở trình duyệt E2E riêng mà được xác minh thông qua tầng API, unit/static check của `formatters.js`/`router/index.js` và đóng gói Vite.

---

## 2. Danh Sách Hạng Mục Đã Sửa & Bổ Sung Theo Commit Tiếng Việt

| Mã hạng mục | Loại bảo trì | Tóm tắt thay đổi | Commit |
|---|---|---|---|
| `COR-01` | Hiệu chỉnh | Kiểm soát tồn kho `SoQuyen` nguyên tử khi duyệt/trả và chặn chuyển trạng thái ngược vòng đời (`TuChoi`/`DaTra` -> `DaDuyet`) | `0abbc19` |
| `COR-02` | Hiệu chỉnh | Sửa `SachService.findByTen` -> `findByTenSach` và đọc cả `?Ten=` lẫn `?ten=` khi lọc độc giả | `53b53bd` |
| `COR-03` | Hiệu chỉnh | Bỏ `upsert: true` để trả `409 Conflict` khi trùng mã `MaSach`/`maNXB`; sửa `.populate()` dùng virtual fields | `f797ceb` |
| `COR-04` | Hiệu chỉnh | Import `ApiError` ở `yeucaumuonsach.controller.js`; xử lý `req.file` trong `sach.controller.update`; chuẩn hóa đường dẫn tuyệt đối thư mục `uploads/` và HTTP `201` | `2117ce8`, `6918c4e` |
| `ADP-01` | Thích ứng | Bổ sung `auth.middleware.js` (JWT `verifyToken`, RBAC `requireRole`, `requireSelfOrRole`), Bcrypt hooks cho `DocGia` & `NhanVien`, ẩn `password` khỏi JSON, đồng bộ interceptor Frontend | `ca0c580` |
| `PRF-01` | Hoàn thiện | Bổ sung chỉ mục MongoDB (`TenSach`, `MaNXB`, `MaDocGia+TrangThai+NgayYeuCau`, `tenDocGia`, `tenNXB`, `Chucvu`) đạt `IXSCAN` | `5cba04e` |
| `PRF-03` | Hoàn thiện | Bổ sung lớp validation tập trung (`schemas.validator.js`, `validate.middleware.js`) kiểm tra `MAX_BOOKS_ALLOWED=3`, `NgayHenTra >= hiện tại`; mở rộng `gioiTinh`, `MoTa`, `GhiChu`; sửa thứ tự tham số `ApiError` | `75c342f` |
| `ADP-03` | Thích ứng | Chuẩn hóa response envelope `{ success, message, data, meta }`, header `X-API-Version: v1`, prefix `/api/v1`, chuẩn hóa trường JSON `camelCase` và đồng bộ Frontend | `b7325a6` |
| `PRV-01` | Dự phòng | Loại bỏ module trùng lặp `TheoDoiMuonSach` (`/api/muonsach`), tách tầng `BaseRepository`, `YeuCauMuonSachRepository` và `AuthService` | `715dbb8` |
| `PRF-02` | Hoàn thiện | Bổ sung API `/api/v1/thongke/overview`, `/api/v1/thongke/export` (`.xlsx` & `.csv` UTF-8 BOM) và nút xuất báo cáo trên giao diện quản trị | `39610df` |
| `PRV-02` | Dự phòng | Bổ sung hệ thống ghi log tập trung (`app.log`, `error.log`, `audit.log`), HTTP access logger và trang tài liệu OpenAPI/Swagger (`/api-docs`, `/api-docs.json`) | `fcb9a52` |
| `ADP-02` | Thích ứng | Đóng gói `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yml`, `.env.example`, `backend/.env.example` và cấu hình `CORS_ORIGIN` | `ddbf7e4`, `bab59db` |

---

## 3. Kết Quả Chi Tiết 42 Test Case (`TC-01` – `TC-42`)

| Mã TC | Mã Yêu Cầu | Tiêu đề Test Case | Trước BT | Sau BT | Kết quả thực tế ghi nhận |
|---|---|---|---|---|---|
| `TC-01` | `FR-01` | Đăng ký tài khoản Độc giả mới thành công (`DG099`) | Pass | **Pass** | HTTP 201, tạo `DG099` thành công và ẩn `password` |
| `TC-02` | `FR-01` | Đăng ký thất bại khi SĐT sai định dạng | Pass | **Pass** | HTTP 400: `Số điện thoại phải gồm 9–12 chữ số` |
| `TC-03` | `FR-02` | Đăng nhập Độc giả thành công (`DG001`) | Pass | **Pass** | Đăng nhập `DG001` thành công, nhận JWT token |
| `TC-04` | `FR-02` | Đăng nhập Quản trị viên thành công (`NV001`) | Pass | **Pass** | `NV001` (`admin`) và `NV002` (`nhanvien`) đăng nhập thành công |
| `TC-05` | `FR-02` | Chặn Độc giả truy cập trang quản trị `/admin/quanlysach` | Pass | **Pass** | Route Guard kiểm tra `requiresAuth` và vai trò `admin`/`nhanvien` |
| `TC-06` | `FR-09` | Cập nhật thông tin cá nhân trên trang Hồ sơ (`/ho-so`) | Pass | **Pass** | Cập nhật địa chỉ thành công qua `PUT /api/v1/docgia/:id` |
| `TC-07` | `FR-09` | Đăng xuất xóa sạch phiên làm việc và giỏ hàng | Pass | **Pass** | `HoSoCaNhan` và `AppHeader` xóa sạch 5 khóa phiên & phát `auth-updated` |
| `TC-08` | `FR-03` | Trang chủ hiển thị danh mục sách với ảnh bìa và tên NXB | Pass | **Pass** | Trả về 5 đầu sách kèm ảnh bìa và `thongTinNXB` |
| `TC-09` | `FR-04` | Tìm kiếm nhanh từ thanh Header điều hướng sang `/sach?q=` | Pass | **Pass** | Header điều hướng `/sach?q=` và API lọc đúng `S007` |
| `TC-10` | `FR-05` | Giới hạn chọn tối đa 3 quyển trên trang Chi tiết sách | Pass | **Pass** | `ChiTietSach.vue` giới hạn chọn tối đa `min(soLuongTon, 3)` |
| `TC-11` | `FR-05` | Kiểm soát không cho thêm vượt quá tồn kho hiện có | Pass | **Pass** | Cả `ChiTietSach.vue` và `Cart.vue` chặn thêm vượt `soQuyen` |
| `TC-12` | `FR-06` | Thêm sách vào giỏ và đồng bộ số lượng hiển thị trên Header | Pass | **Pass** | `AppHeader` đồng bộ tổng `soLuong` qua sự kiện `cart-updated` |
| `TC-13` | `FR-06` | Chặn tài khoản Nhân viên/Admin gửi yêu cầu mượn tại Giỏ hàng & API | Pass | **Pass** | Chặn ở cả `Cart.vue` và tầng API (HTTP 403 cho tài khoản nhân viên) |
| `TC-14` | `FR-07` | Xác nhận và gửi yêu cầu mượn sách hợp lệ | Pass | **Pass** | Tạo phiếu `DangCho` thành công (`6b0903df31e31796315f98ca`) |
| `TC-15` | `FR-07` | Chặn gửi yêu cầu mượn khi chọn ngày hẹn trả trong quá khứ | Pass | **Pass** | HTTP 400 từ chối ngày hẹn trả quá khứ: `NgayHenTra không được nhỏ hơn ngày hiện tại` |
| `TC-16` | `FR-08` | Hiển thị đúng số lượng từng sách và tổng số quyển trong Lịch sử mượn | Pass | **Pass** | Lịch sử trả về đúng `soLuong` từng sách (2, 1) và tổng = 3 |
| `TC-17` | `FR-08` | Hiển thị đúng trạng thái, thanh tiến trình 3 bước & cảnh báo quá hạn | Pass | **Pass** | Formatter nhận diện đúng `Quá hạn trả` và 3 bước tiến trình |
| `TC-18` | `FR-10; FR-11` | Thêm đầu sách mới kèm tải lên ảnh bìa tại `/sach/them` | Pass | **Pass** | Tạo `S999` thành công kèm ảnh `/uploads/...` lưu trong `backend/public/uploads` |
| `TC-19` | `FR-12` | Chỉnh sửa thông tin văn bản/số của sách tại `/sach/sua/:id` | Pass | **Pass** | Cập nhật tên và đơn giá `S999` thành công |
| `TC-20` | `FR-10` | Xóa đầu sách khỏi danh mục tại `/admin/quanlysach` | Pass | **Pass** | Xóa sách `S998` thành công và xác minh không còn trong CSDL |
| `TC-21` | `FR-13` | Thêm mới và Chỉnh sửa Nhà xuất bản (`NXB999`) | Pass | **Pass** | Tạo mới (HTTP 201) và cập nhật `NXB999` thành công |
| `TC-22` | `FR-13` | Xóa Nhà xuất bản (`NXB999`) | Pass | **Pass** | Xóa `NXB999` khỏi CSDL thành công |
| `TC-23` | `FR-14` | Thêm mới và Chỉnh sửa Độc giả tại `/admin/docgia` (`DG888`) | Pass | **Pass** | Thêm, sửa và xóa Độc giả `DG888` thành công |
| `TC-24` | `FR-15` | Thủ thư Duyệt và Xác nhận trả phiếu mượn | Pass | **Pass** | Chuyển trạng thái `DangCho -> DaDuyet -> DaTra` thành công |
| `TC-25` | `FR-15` | Thủ thư Từ chối phiếu mượn đang chờ duyệt | Pass | **Pass** | Từ chối phiếu `DangCho -> TuChoi` thành công |
| `TC-26` | `COR-01` | Đồng bộ tồn kho `SoQuyen` khi duyệt mượn và xác nhận trả sách | Fail | **Pass** | Duyệt trừ kho, trả hoàn kho đúng (`12 -> 10 -> 12`) và chặn duyệt sách hết tồn (HTTP 400) |
| `TC-27` | `COR-01` | Chặn chuyển trạng thái không hợp lệ (`TuChoi`/`DaTra` -> `DaDuyet`) | Fail | **Pass** | HTTP 400 chặn chuyển ngược trạng thái đã kết thúc `TuChoi`/`DaTra` |
| `TC-28` | `COR-02` | Tìm kiếm sách theo tham số `TenSach` qua `GET /api/sach` | Fail | **Pass** | HTTP 200, tìm thấy đúng `S007` (`Clean Code`) |
| `TC-29` | `COR-02` | Tìm kiếm độc giả theo tham số `?Ten=Anh` qua `GET /api/docgia` | Fail | **Pass** | HTTP 200, lọc chính xác độc giả `DG001` |
| `TC-30` | `COR-03` | Ngăn chặn ghi đè khi tạo sách hoặc NXB trùng mã | Fail | **Pass** | Trả về HTTP 409 Conflict và giữ nguyên bản ghi gốc |
| `TC-31` | `COR-03` | Truy xuất dữ liệu liên kết (`.populate`) sách và phiếu mượn | Fail | **Pass** | Populate virtual NXB, Độc giả và Sách đầy đủ |
| `TC-32` | `COR-04` | Xử lý ngoại lệ nhánh `catch` Controller dùng `ApiError` | Fail | **Pass** | HTTP 500 JSON chuẩn qua `ApiError`: `Lỗi khi lấy lịch sử mượn: Simulated DB failure for TC-32` |
| `TC-33` | `COR-04` | Cập nhật ảnh bìa mới khi chỉnh sửa sách | Fail | **Pass** | Cập nhật ảnh bìa mới thành công qua `PUT /api/v1/sach/:id` với `req.file` |
| `TC-34` | `ADP-01` | Chặn truy cập API quản trị khi thiếu Token hoặc sai vai trò | Fail | **Pass** | Trả về HTTP 401 khi thiếu token và HTTP 403 khi Độc giả gọi API quản trị |
| `TC-35` | `ADP-01` | Bảo vệ mật khẩu trong API trả về và hash Bcrypt trong CSDL | Fail | **Pass** | 100% tài khoản `DocGia` & `NhanVien` hash Bcrypt (`$2b$...`) và ẩn khỏi JSON |
| `TC-36` | `ADP-02` | Đóng gói triển khai Docker, Compose, Nginx và `.env.example` | Fail | **Pass** | Đầy đủ 6 tệp cấu hình triển khai chuẩn hóa |
| `TC-37` | `ADP-03` | Nhất quán quy ước `camelCase`, envelope và `/api/v1` | Fail | **Pass** | 4 nhóm endpoint dùng chung envelope chuẩn, header `X-API-Version: v1` và khóa `camelCase` |
| `TC-38` | `PRF-01` | Chỉ mục MongoDB sử dụng `IXSCAN` (không `COLLSCAN`) | Fail | **Pass** | Cả hai truy vấn `saches` và `yeucaumuonsaches` đều dùng `IXSCAN` |
| `TC-39` | `PRF-02` | Tính năng Thống kê tổng hợp & Xuất báo cáo Excel/CSV | Fail | **Pass** | Overview JSON, tệp `.xlsx` (chữ ký `PK`) và `.csv` (`UTF-8 BOM`) hợp lệ |
| `TC-40` | `PRF-03` | Kiểm soát số lượng mượn và ngày hẹn trả trực tiếp qua API | Fail | **Pass** | HTTP 400 từ chối payload vi phạm (`SoLuong=10`, `NgayHenTra='2020-01-01'`) |
| `TC-41` | `PRV-01` | Thống nhất kiến trúc MVC/Repository & bỏ module trùng lặp | Fail | **Pass** | `/api/muonsach` trả 404, loại bỏ `TheoDoiMuonSach`, tách rõ `Repository` & `AuthService` |
| `TC-42` | `PRV-02` | Hệ thống ghi nhật ký tập trung (`logs/`) & tài liệu API (`/api-docs`) | Fail | **Pass** | Ghi nhận đầy đủ `app.log`, `error.log`, `audit.log`; `/api-docs` và `/api-docs.json` hoạt động |
