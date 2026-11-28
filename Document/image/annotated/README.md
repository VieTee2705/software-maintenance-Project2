# Danh mục Ảnh Minh Chứng Báo Cáo Bảo Trì — QLThuVien

Thư mục này chứa trọn bộ **23 ảnh minh chứng đã chèn tiêu đề, khung đánh dấu số thứ tự và chú thích tiếng Việt** sẵn sàng chèn trực tiếp vào báo cáo Word. Toàn bộ 12 ảnh Postman gốc tại `Document/image/1.png`–`12.png` vẫn được giữ nguyên.

---

## Phần 1: 12 ảnh Postman gốc đã biên tập & chèn giải thích (`01` – `12`)

| STT | Tệp ảnh | Ảnh gốc | Mã bảo trì | Test Case | Gợi ý chú thích (Caption) trong báo cáo |
| :-: | :--- | :-: | :--- | :--- | :--- |
| 01 | [01_ADP-01_TC34_ChuaCoToken_401.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/01_ADP-01_TC34_ChuaCoToken_401.png) | `1.png` | `ADP-01` | TC-34 | Hình 1: Kiểm thử chặn truy cập trái phép (`401 Unauthorized`) khi gọi `DELETE /api/v1/sach/...` không có JWT Token. |
| 02 | [02_ADP-01_TC03_DangNhapDocGia_JWT.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/02_ADP-01_TC03_DangNhapDocGia_JWT.png) | `2.png` | `ADP-01` | TC-03 | Hình 2: Độc giả (`DG001`) đăng nhập thành công (`200 OK`), xác thực mật khẩu Bcrypt và nhận JWT Token kèm vai trò `docgia`. |
| 03 | [03_ADP-01_TC04_DangNhapAdmin_JWT.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/03_ADP-01_TC04_DangNhapAdmin_JWT.png) | `3.png` | `ADP-01` | TC-04 | Hình 3: Quản trị viên (`NV001`) đăng nhập thành công (`200 OK`), đồng bộ Bcrypt cho `NhanVien` và nhận JWT Token quyền `admin`. |
| 04 | [04_ADP-01_TC34_DocGiaGoiAdmin_403.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/04_ADP-01_TC34_DocGiaGoiAdmin_403.png) | `4.png` | `ADP-01` | TC-34 | Hình 4: Kiểm thử phân quyền RBAC — chặn Độc giả gọi API quản trị `GET /api/v1/docgia` với mã `403 Forbidden`. |
| 05 | [05_ADP-01_TC35_AdminLayDSDocGia_AnPassword.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/05_ADP-01_TC35_AdminLayDSDocGia_AnPassword.png) | `5.png` | `ADP-01` | TC-35 | Hình 5: Admin truy xuất danh sách Độc giả (`200 OK`), trường `password` được ẩn hoàn toàn khỏi JSON phản hồi. |
| 06 | [06_COR-02_COR-03_TC28_TimSachTenSach_PopulateNXB.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/06_COR-02_COR-03_TC28_TimSachTenSach_PopulateNXB.png) | `6.png` | `COR-02`, `COR-03` | TC-28, TC-31 | Hình 6: Khắc phục bộ lọc tìm sách theo `?TenSach=Clean` và đồng bộ `populate` thông tin Nhà xuất bản (`maNXB` → đối tượng NXB). |
| 07 | [07_COR-03_TC30_ChongGhiDeTrungMa_409.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/07_COR-03_TC30_ChongGhiDeTrungMa_409.png) | `7.png` | `COR-03` | TC-30 | Hình 7: Kiểm thử chống ghi đè trùng khóa khi tạo sách trùng `MaSach=S001`, máy chủ trả về `409 Conflict` thay vì ghi đè bản ghi cũ. |
| 08 | [08_ADP-03_COR-03_TC31_TC37_Envelope_CamelCase_Populate.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/08_ADP-03_COR-03_TC31_TC37_Envelope_CamelCase_Populate.png) | `8.png` | `ADP-03`, `COR-03` | TC-31, TC-37 | Hình 8: Chuẩn hóa hợp đồng REST API `/api/v1` (Envelope `{success, message, data, meta}`, khóa `camelCase`) và `populate` đầy đủ Độc giả, Sách, NXB. |
| 09 | [09_PRF-03_TC40_ServerValidation_400.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/09_PRF-03_TC40_ServerValidation_400.png) | `9.png` | `PRF-03` | TC-40 | Hình 9: Xác thực dữ liệu phía máy chủ (Server-side Validation) chặn yêu cầu mượn quá 3 quyển và ngày trả ở quá khứ (`400 Bad Request`). |
| 10 | [10_COR-01_TC27_ChanChuyenTrangThaiNguoc_400.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/10_COR-01_TC27_ChanChuyenTrangThaiNguoc_400.png) | `10.png` | `COR-01` | TC-27 | Hình 10: Máy trạng thái phiếu mượn chặn chuyển trạng thái ngược từ `TuChoi` sang `DaDuyet` (`400 Bad Request`). |
| 11 | [11_PRF-02_TC39_API_ThongKeTongQuan_200.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/11_PRF-02_TC39_API_ThongKeTongQuan_200.png) | `11.png` | `PRF-02` | TC-39 | Hình 11: API thống kê tổng quan `GET /api/v1/thongke/overview` trả về tổng sách/độc giả, trạng thái mượn, quá hạn và Top sách mượn nhiều. |
| 12 | [12_PRV-01_TC41_LoaiBoModuleTrungLap_404.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/12_PRV-01_TC41_LoaiBoModuleTrungLap_404.png) | `12.png` | `PRV-01` | TC-41 | Hình 12: Xác nhận đã gỡ bỏ hoàn toàn module trùng lặp `/api/muonsach` (`404 Not Found`), giữ duy nhất `YeuCauMuonSach`. |

---

## Phần 2: 11 ảnh minh chứng bổ sung (Giao diện Web thực tế, MongoDB, Log, Docker & TestReport2) (`13` – `23`)

| STT | Tệp ảnh | Nguồn chụp | Mã bảo trì | Test Case | Gợi ý chú thích (Caption) trong báo cáo |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 13 | [13_PRV-02_TC42_Swagger_ApiDocs.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/13_PRV-02_TC42_Swagger_ApiDocs.png) | Trình duyệt (`/api-docs`) | `PRV-02` | TC-42 | Hình 13: Giao diện tài liệu API tương tác OpenAPI 3.0 / Swagger UI tại `/api-docs` hỗ trợ xác thực JWT Bearer. |
| 14 | [14_PRF-02_TC39_GiaoDien_ThongKe_XuatExcel.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/14_PRF-02_TC39_GiaoDien_ThongKe_XuatExcel.png) | Trình duyệt (`/admin/muonsach`) | `PRF-02` | TC-39 | Hình 14: Giao diện Quản lý Mượn Trả sau bảo trì tích hợp thống kê quá hạn, Top sách mượn nhiều và nút Xuất Excel / Xuất CSV. |
| 15 | [15_COR-02_TC29_LocDocGia_UI.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/15_COR-02_TC29_LocDocGia_UI.png) | Trình duyệt (`/admin/docgia`) | `COR-02` | TC-29 | Hình 15: Giao diện Quản lý Độc giả tìm kiếm chính xác theo từ khóa `"Anh"` trả về đúng 1 bản ghi (`DG001 — Lê Minh Anh`). |
| 16 | [16_COR-04_PRF-03_TC33_ChinhSuaSach_AnhBia_MoTa.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/16_COR-04_PRF-03_TC33_ChinhSuaSach_AnhBia_MoTa.png) | Trình duyệt (`/sach/sua/:id`) | `COR-04`, `PRF-03` | TC-19, TC-33 | Hình 16: Giao diện Chỉnh sửa Sách nạp dữ liệu từ `/api/v1/sach/:id`, bổ sung trường Mô tả (`MoTa`) và tải ảnh bìa mới (`req.file`). |
| 17 | [17_COR-01_TC26_DongBoTonKho_SoQuyen.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/17_COR-01_TC26_DongBoTonKho_SoQuyen.png) | Kiểm chứng API & MongoDB | `COR-01` | TC-26 | Hình 17: Kiểm chứng đồng bộ tồn kho `SoQuyen` (`12 → 10` khi duyệt, `10 → 12` khi trả) và chặn duyệt sách hết hàng (`S012`, `400`). |
| 18 | [18_COR-04_TC32_TC33_CapNhatAnh_Va_ApiError.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/18_COR-04_TC32_TC33_CapNhatAnh_Va_ApiError.png) | Kiểm chứng API & Middleware | `COR-04` | TC-32, TC-33 | Hình 18: Kiểm chứng cập nhật ảnh bìa qua `req.file` lưu tệp trên đĩa (`TC-33`) và nhánh `catch` trả `ApiError` HTTP 500 chuẩn (`TC-32`). |
| 19 | [19_ADP-01_TC35_HashBcrypt_MongoDB.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/19_ADP-01_TC35_HashBcrypt_MongoDB.png) | Truy vấn MongoDB (`docgias`, `nhanviens`) | `ADP-01` | TC-35 | Hình 19: Truy vấn trực tiếp MongoDB xác minh mật khẩu Độc giả và Nhân viên đều được băm Bcrypt (`$2b$10$...`), không còn plain-text. |
| 20 | [20_PRF-01_TC38_MongoDB_Index_IXSCAN.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/20_PRF-01_TC38_MongoDB_Index_IXSCAN.png) | `explain('executionStats')` MongoDB | `PRF-01` | TC-38 | Hình 20: Kết quả `explain('executionStats')` trên MongoDB chứng minh truy vấn sách và phiếu mượn sử dụng chỉ mục đạt `IXSCAN`. |
| 21 | [21_PRV-02_TC42_Logging_App_Audit_Error.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/21_PRV-02_TC42_Logging_App_Audit_Error.png) | `backend/logs/` & Export API | `PRV-02`, `PRF-02` | TC-39, TC-42 | Hình 21: Hệ thống Logging tập trung (`audit.log`, `error.log`, `app.log`) và xác minh xuất tệp báo cáo `.xlsx` (OpenXML) / `.csv` (UTF-8 BOM). |
| 22 | [22_ADP-02_PRV-01_TC36_TC41_Docker_Nginx_MVC.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/22_ADP-02_PRV-01_TC36_TC41_Docker_Nginx_MVC.png) | `docker-compose.yml`, `nginx.conf`, cây thư mục | `ADP-02`, `PRV-01` | TC-36, TC-41 | Hình 22: Đóng gói triển khai Docker (`mongo:7`, `backend`, `frontend` Nginx) và cấu trúc phân tầng MVC/Service/Repository/Validator sạch. |
| 23 | [23_TongKet_TestReport2_42_Pass.png](file:///d:/Download/BAITAPLON/QLThuVien/Document/image/annotated/23_TongKet_TestReport2_42_Pass.png) | `npm test` (`runTests.mjs`) & `vite build` | Toàn bộ 12 hạng mục | TC-01 – TC-42 | Hình 23: Tổng kết chạy kiểm thử hồi quy và xác nhận sau bảo trì đạt **42/42 PASS (100%)** kèm build Frontend Vite thành công. |

---

## Bảng đối chiếu phủ đủ 12 hạng mục bảo trì

| Mã hạng mục | Loại bảo trì | Ảnh minh chứng tương ứng |
| :--- | :--- | :--- |
| `COR-01` | Hiệu chỉnh — Đồng bộ tồn kho & máy trạng thái mượn trả | **Ảnh 10**, **Ảnh 17** |
| `COR-02` | Hiệu chỉnh — Sửa bộ lọc tìm kiếm Sách & Độc giả | **Ảnh 06**, **Ảnh 15** |
| `COR-03` | Hiệu chỉnh — Chống ghi đè trùng mã (`409`) & chuẩn hóa `populate` | **Ảnh 06**, **Ảnh 07**, **Ảnh 08** |
| `COR-04` | Hiệu chỉnh — Sửa `ApiError` nhánh `catch` & upload ảnh `req.file` | **Ảnh 16**, **Ảnh 18** |
| `ADP-01` | Thích ứng — Xác thực JWT, phân quyền RBAC & đồng bộ Bcrypt | **Ảnh 01**, **Ảnh 02**, **Ảnh 03**, **Ảnh 04**, **Ảnh 05**, **Ảnh 19** |
| `ADP-02` | Thích ứng — Container hóa Docker, Nginx Reverse Proxy & `.env.example` | **Ảnh 22** |
| `ADP-03` | Thích ứng — Chuẩn hóa REST `/api/v1`, Envelope JSON & `camelCase` | **Ảnh 08** |
| `PRF-01` | Hoàn thiện — Chỉ mục MongoDB (Index) đạt `IXSCAN` & phân trang | **Ảnh 20** |
| `PRF-02` | Hoàn thiện — Thống kê tổng quan & xuất báo cáo Excel/CSV | **Ảnh 11**, **Ảnh 14**, **Ảnh 21** |
| `PRF-03` | Hoàn thiện — Validation phía máy chủ (`400`) & trường `MoTa` sách | **Ảnh 09**, **Ảnh 16** |
| `PRV-01` | Dự phòng — Gỡ module trùng lặp `TheoDoiMuonSach` & tách tầng Repository | **Ảnh 12**, **Ảnh 22** |
| `PRV-02` | Dự phòng — OpenAPI/Swagger (`/api-docs`), Logging tập trung & Test Suite 42 TC | **Ảnh 13**, **Ảnh 21**, **Ảnh 23** |
