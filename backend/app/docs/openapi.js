export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "QLThuVien API Documentation",
    version: "1.0.0",
    description:
      "Tài liệu REST API chuẩn hóa (/api/v1) cho Hệ thống Quản lý Thư viện QLThuVien.",
  },
  servers: [
    { url: "/api/v1", description: "API v1 (Chuẩn hóa)" },
    { url: "/api", description: "API Alias tương thích ngược" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ApiEnvelope: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { nullable: true },
          meta: {
            type: "object",
            properties: {
              apiVersion: { type: "string", example: "v1" },
              timestamp: { type: "string", format: "date-time" },
              path: { type: "string" },
            },
          },
        },
      },
    },
  },
  paths: {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Đăng nhập Độc giả hoặc Nhân viên",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["username", "password"],
                properties: {
                  username: { type: "string", example: "NV001" },
                  password: { type: "string", example: "admin12345" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Đăng nhập thành công, trả về user, role và JWT token" },
          401: { description: "Sai mật khẩu" },
          404: { description: "Tài khoản không tồn tại" },
        },
      },
    },
    "/sach": {
      get: {
        tags: ["Sách"],
        summary: "Lấy danh sách sách hoặc tìm theo tên (?TenSach= / ?q=)",
        parameters: [
          { name: "TenSach", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "Danh sách sách chuẩn hóa" } },
      },
      post: {
        tags: ["Sách"],
        summary: "Thêm sách mới (Admin / Nhân viên)",
        security: [{ bearerAuth: [] }],
        responses: {
          201: { description: "Tạo sách thành công" },
          401: { description: "Chưa xác thực" },
          403: { description: "Không đủ quyền" },
          409: { description: "Trùng mã sách" },
        },
      },
    },
    "/sach/{id}": {
      get: {
        tags: ["Sách"],
        summary: "Lấy chi tiết sách theo ID kèm thông tin NXB",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Chi tiết sách" }, 404: { description: "Không tìm thấy" } },
      },
      put: {
        tags: ["Sách"],
        summary: "Cập nhật sách và ảnh bìa (Admin / Nhân viên)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Cập nhật thành công" } },
      },
      delete: {
        tags: ["Sách"],
        summary: "Xóa sách theo ID (Admin / Nhân viên)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Xóa thành công" } },
      },
    },
    "/nhaxuatban": {
      get: { tags: ["Nhà xuất bản"], summary: "Lấy danh sách nhà xuất bản", responses: { 200: { description: "Danh sách NXB" } } },
      post: {
        tags: ["Nhà xuất bản"],
        summary: "Thêm nhà xuất bản (Admin / Nhân viên)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Tạo thành công" }, 409: { description: "Trùng maNXB" } },
      },
    },
    "/docgia": {
      get: {
        tags: ["Độc giả"],
        summary: "Danh sách độc giả (Admin / Nhân viên), hỗ trợ lọc ?Ten= hoặc ?ten=",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "Ten", in: "query", schema: { type: "string" } }],
        responses: { 200: { description: "Danh sách độc giả (ẩn password)" } },
      },
      post: {
        tags: ["Độc giả"],
        summary: "Đăng ký / Tạo tài khoản độc giả mới",
        responses: { 201: { description: "Tạo tài khoản thành công" }, 400: { description: "Dữ liệu không hợp lệ" } },
      },
    },
    "/yeucaumuonsach": {
      get: {
        tags: ["Mượn trả sách"],
        summary: "Lấy toàn bộ phiếu mượn (Admin / Nhân viên)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Danh sách phiếu mượn" } },
      },
      post: {
        tags: ["Mượn trả sách"],
        summary: "Gửi yêu cầu mượn sách (Độc giả, tối đa 3 quyển, ngày hẹn trả hợp lệ)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Tạo phiếu mượn thành công" }, 400: { description: "Vi phạm giới hạn số lượng / ngày trả" } },
      },
    },
    "/yeucaumuonsach/{id}": {
      put: {
        tags: ["Mượn trả sách"],
        summary: "Duyệt / Từ chối / Xác nhận trả phiếu mượn và đồng bộ tồn kho SoQuyen",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Cập nhật trạng thái thành công" }, 400: { description: "Chuyển trạng thái bất hợp lệ hoặc hết tồn kho" } },
      },
    },
    "/yeucaumuonsach/history/{maDocGia}": {
      get: {
        tags: ["Mượn trả sách"],
        summary: "Lấy lịch sử mượn sách theo mã độc giả",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "maDocGia", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Lịch sử mượn của độc giả" } },
      },
    },
    "/thongke/overview": {
      get: {
        tags: ["Thống kê & Báo cáo"],
        summary: "Tổng hợp số liệu sách, độc giả, tỷ lệ quá hạn, top sách mượn nhiều",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Dữ liệu thống kê tổng quan" } },
      },
    },
    "/thongke/export": {
      get: {
        tags: ["Thống kê & Báo cáo"],
        summary: "Xuất báo cáo Excel (.xlsx) hoặc CSV (.csv)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "type", in: "query", schema: { type: "string", enum: ["muonsach", "sach", "docgia"] } },
          { name: "format", in: "query", schema: { type: "string", enum: ["xlsx", "csv"] } },
        ],
        responses: { 200: { description: "Tệp báo cáo .xlsx hoặc .csv" } },
      },
    },
  },
};

export function renderSwaggerHtml(specUrl = "/api-docs.json") {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QLThuVien - API Documentation (Swagger / OpenAPI)</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; }
    .fallback-wrap { max-width: 960px; margin: 24px auto; padding: 24px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; }
    .ep { padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 8px; }
    .method { display: inline-block; min-width: 64px; font-weight: 700; color: #1e3a8a; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <div id="fallback-docs" class="fallback-wrap" style="display:none;">
    <h1>QLThuVien API Documentation (OpenAPI 3.0)</h1>
    <p>Spec JSON: <a href="${specUrl}">${specUrl}</a></p>
    <div id="endpoints"></div>
  </div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    if (window.SwaggerUIBundle) {
      window.ui = SwaggerUIBundle({ url: "${specUrl}", dom_id: "#swagger-ui" });
    } else {
      document.getElementById("fallback-docs").style.display = "block";
      fetch("${specUrl}").then(r => r.json()).then(spec => {
        const container = document.getElementById("endpoints");
        Object.entries(spec.paths || {}).forEach(([path, methods]) => {
          Object.entries(methods).forEach(([method, info]) => {
            const div = document.createElement("div");
            div.className = "ep";
            div.innerHTML = '<span class="method">' + method.toUpperCase() + '</span> <code>' + path + '</code> — ' + (info.summary || "");
            container.appendChild(div);
          });
        });
      });
    }
  </script>
</body>
</html>`;
}
