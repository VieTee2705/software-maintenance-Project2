import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

import app from "../app.js";
import NhaXuatBan from "../app/models/NhaXuatBan.js";
import Sach from "../app/models/Sach.js";
import DocGia from "../app/models/Docgia.js";
import NhanVien from "../app/models/NhanVien.js";
import YeuCauMuonSach from "../app/models/YeuCauMuonSach.js";
import YeuCauMuonSachService from "../app/services/yeucaumuonsach.service.js";
import { getBorrowStatusInfo, isOverdueBorrow } from "../../frontend/src/utils/formatters.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../..");
const BACKEND_DIR = path.resolve(__dirname, "..");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/qlthuvien_test";

let server;
let baseUrl;
const results = [];

function recordResult(maTC, name, passed, detail) {
  results.push({ maTC, name, status: passed ? "Pass" : "Fail", detail });
  const icon = passed ? "PASS" : "FAIL";
  console.log(`[${icon}] ${maTC}: ${name} — ${detail}`);
}

async function runCase(maTC, name, fn) {
  try {
    const detail = await fn();
    recordResult(maTC, name, true, detail || "OK");
  } catch (err) {
    recordResult(maTC, name, false, err.message);
  }
}

async function api(endpoint, options = {}) {
  const res = await fetch(`${baseUrl}${endpoint}`, options);
  const contentType = res.headers.get("content-type") || "";
  let body;
  if (contentType.includes("application/json")) {
    body = await res.json();
  } else {
    body = Buffer.from(await res.arrayBuffer());
  }
  return { status: res.status, headers: res.headers, body };
}

function hasOnlyCamelKeys(obj) {
  if (obj === null || obj === undefined || typeof obj !== "object") return true;
  if (Array.isArray(obj)) return obj.every(hasOnlyCamelKeys);
  for (const [k, v] of Object.entries(obj)) {
    if (k !== "_id" && /^[A-Z]/.test(k)) {
      return false;
    }
    if (!hasOnlyCamelKeys(v)) return false;
  }
  return true;
}

function hasIXSCAN(plan) {
  if (!plan || typeof plan !== "object") return false;
  if (plan.stage === "IXSCAN") return true;
  if (plan.inputStage && hasIXSCAN(plan.inputStage)) return true;
  if (Array.isArray(plan.inputStages) && plan.inputStages.some(hasIXSCAN)) {
    return true;
  }
  return false;
}

async function seedTestData() {
  await Promise.all([
    YeuCauMuonSach.deleteMany({}),
    Sach.deleteMany({}),
    NhaXuatBan.deleteMany({}),
    DocGia.deleteMany({}),
    NhanVien.deleteMany({}),
  ]);

  await NhaXuatBan.insertMany([
    { maNXB: "NXB001", tenNXB: "Nhà Xuất Bản Trẻ", diaChi: "TP.HCM" },
    { maNXB: "NXB002", tenNXB: "Nhà Xuất Bản Kim Đồng", diaChi: "Hà Nội" },
    { maNXB: "NXB003", tenNXB: "NXB Tổng Hợp", diaChi: "TP.HCM" },
    { maNXB: "NXB006", tenNXB: "Prentice Hall", diaChi: "USA" },
  ]);

  await Sach.insertMany([
    { MaSach: "S001", TenSach: "Đắc Nhân Tâm", TacGia: "Dale Carnegie", NamXuatBan: 1936, DonGia: 89000, SoQuyen: 12, MaNXB: "NXB003", HinhAnh: "/uploads/seed-S001.jpg" },
    { MaSach: "S002", TenSach: "Nhà Giả Kim", TacGia: "Paulo Coelho", NamXuatBan: 1988, DonGia: 79000, SoQuyen: 8, MaNXB: "NXB001", HinhAnh: "/uploads/seed-S002.jpg" },
    { MaSach: "S007", TenSach: "Clean Code: A Handbook of Agile Software Craftsmanship", TacGia: "Robert C. Martin", NamXuatBan: 2008, DonGia: 320000, SoQuyen: 5, MaNXB: "NXB006", HinhAnh: "/uploads/seed-S007.jpg" },
    { MaSach: "S012", TenSach: "1984", TacGia: "George Orwell", NamXuatBan: 1949, DonGia: 120000, SoQuyen: 0, MaNXB: "NXB001", HinhAnh: "/uploads/seed-S012.jpg" },
    { MaSach: "S014", TenSach: "Harry Potter và Hòn Đá Phù Thủy", TacGia: "J. K. Rowling", NamXuatBan: 1997, DonGia: 165000, SoQuyen: 3, MaNXB: "NXB001", HinhAnh: "/uploads/seed-S014.jpg" },
  ]);

  await DocGia.create([
    { maDocGia: "DG001", password: "123456", hoLot: "Lê Minh", tenDocGia: "Anh", diaChi: "Cần Thơ", dienThoai: "0901234567", email: "minhanh@gmail.com", gioiTinh: "Nam", ngaySinh: new Date("2002-05-14") },
    { maDocGia: "DG002", password: "123456", hoLot: "Phạm Hoàng", tenDocGia: "Nam", diaChi: "Cần Thơ", dienThoai: "0912345678", email: "hoangnam@gmail.com", gioiTinh: "Nam", ngaySinh: new Date("2001-11-20") },
  ]);

  await NhanVien.create([
    { MSNV: "NV001", HoTenNV: "Nguyễn Văn Quản Trị", Password: "admin12345", Chucvu: "admin", Diachi: "Cần Thơ", SoDienThoai: "0909000111" },
    { MSNV: "NV002", HoTenNV: "Trần Thị Thủ Thư", Password: "staff12345", Chucvu: "nhanvien", Diachi: "Cần Thơ", SoDienThoai: "0909000222" },
  ]);

  const now = new Date();
  const offset = (d) => new Date(now.getTime() + d * 86400000);
  await YeuCauMuonSach.create([
    {
      MaDocGia: "DG001",
      DanhSachSach: [{ MaSach: "S001", TenSach: "Đắc Nhân Tâm", SoLuong: 2 }],
      NgayYeuCau: offset(-2),
      NgayHenTra: offset(5),
      TrangThai: "DangCho",
    },
    {
      MaDocGia: "DG002",
      DanhSachSach: [{ MaSach: "S007", TenSach: "Clean Code", SoLuong: 1 }],
      NgayYeuCau: offset(-10),
      NgayHenTra: offset(-2), // quá hạn
      TrangThai: "DaDuyet",
    },
    {
      MaDocGia: "DG001",
      DanhSachSach: [{ MaSach: "S002", TenSach: "Nhà Giả Kim", SoLuong: 1 }],
      NgayYeuCau: offset(-3),
      NgayHenTra: offset(4),
      TrangThai: "TuChoi",
    },
  ]);

  await Promise.all([
    Sach.syncIndexes(),
    YeuCauMuonSach.syncIndexes(),
    DocGia.syncIndexes(),
    NhaXuatBan.syncIndexes(),
    NhanVien.syncIndexes(),
  ]);
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  await seedTestData();

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;

  let dgToken = "";
  let dgId = "";
  let nvToken = "";
  let adminToken = "";
  let createdBookId = "";
  let createdBookImg = "";
  let createdNxbId = "";
  let createdReaderId = "";
  let createdBorrowId = "";

  // TC-01..TC-07
  await runCase("TC-01", "Đăng ký tài khoản Độc giả mới thành công (DG099)", async () => {
    const res = await api("/api/v1/docgia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        maDocGia: "DG099",
        hoLot: "Nguyễn Văn",
        tenDocGia: "Test",
        email: "dg099@test.vn",
        dienThoai: "0912345679",
        password: "123456",
        gioiTinh: "Nam",
      }),
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.maDocGia, "DG099");
    assert.equal(res.body.data.password, undefined);
    return "HTTP 201, tạo DG099 thành công và ẩn password";
  });

  await runCase("TC-02", "Đăng ký thất bại khi SĐT sai định dạng", async () => {
    const res = await api("/api/v1/docgia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hoLot: "Test",
        tenDocGia: "Phone",
        email: "badphone@test.vn",
        dienThoai: "12345",
        password: "123456",
      }),
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    return `HTTP 400: ${res.body.message}`;
  });

  await runCase("TC-03", "Đăng nhập Độc giả thành công (DG001)", async () => {
    const res = await api("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "DG001", password: "123456" }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.role, "docgia");
    assert.ok(res.body.data.token);
    dgToken = res.body.data.token;
    dgId = res.body.data.user._id;
    return "Đăng nhập DG001 thành công, nhận JWT token";
  });

  await runCase("TC-04", "Đăng nhập Quản trị viên thành công (NV001)", async () => {
    const res1 = await api("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "NV001", password: "admin12345" }),
    });
    assert.equal(res1.status, 200);
    assert.equal(res1.body.data.role, "admin");
    adminToken = res1.body.data.token;

    const res2 = await api("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "NV002", password: "staff12345" }),
    });
    assert.equal(res2.status, 200);
    assert.equal(res2.body.data.role, "nhanvien");
    nvToken = res2.body.data.token;
    return "NV001 (admin) và NV002 (nhanvien) đăng nhập thành công";
  });

  await runCase("TC-05", "Chặn Độc giả truy cập trang quản trị /admin/quanlysach", async () => {
    const routerCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/router/index.js"), "utf8");
    assert.ok(routerCode.includes('path: "/admin/quanlysach"'));
    assert.ok(routerCode.includes('role: ["admin", "nhanvien"]'));
    assert.ok(routerCode.includes("loggedInUser.chucVu || loggedInUser.Chucvu"));
    return "Route Guard kiểm tra requiresAuth và vai trò admin/nhanvien";
  });

  await runCase("TC-06", "Cập nhật thông tin cá nhân trên trang Hồ sơ (/ho-so)", async () => {
    const res = await api(`/api/v1/docgia/${dgId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dgToken}`,
      },
      body: JSON.stringify({ diaChi: "99 Đường 30/4, Cần Thơ" }),
    });
    assert.equal(res.status, 200);
    const updated = await DocGia.findById(dgId).lean();
    assert.equal(updated.diaChi, "99 Đường 30/4, Cần Thơ");
    return "Cập nhật địa chỉ thành công qua PUT /api/v1/docgia/:id";
  });

  await runCase("TC-07", "Đăng xuất xóa sạch phiên làm việc và giỏ hàng", async () => {
    const profileCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/views/HoSoCaNhan.vue"), "utf8");
    const headerCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/components/AppHeader.vue"), "utf8");
    for (const key of ["user", "role", "isLoggedIn", "token", "cart"]) {
      assert.ok(profileCode.includes(`localStorage.removeItem("${key}")`));
      assert.ok(headerCode.includes(`localStorage.removeItem("${key}")`));
    }
    return "HoSoCaNhan và AppHeader xóa sạch 5 khóa phiên & phát auth-updated";
  });

  // TC-08..TC-17
  await runCase("TC-08", "Trang chủ hiển thị danh mục sách với ảnh bìa và tên NXB", async () => {
    const res = await api("/api/v1/sach");
    assert.equal(res.status, 200);
    assert.ok(res.body.data.length >= 5);
    assert.ok(res.body.data[0].thongTinNXB?.tenNXB);
    assert.ok(res.body.data[0].hinhAnh);
    return `Trả về ${res.body.data.length} đầu sách kèm ảnh bìa và thongTinNXB`;
  });

  await runCase("TC-09", "Tìm kiếm nhanh từ thanh Header điều hướng sang /sach?q=", async () => {
    const headerCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/components/AppHeader.vue"), "utf8");
    assert.ok(headerCode.includes('router.push(q ? { path: "/sach", query: { q } }'));
    const res = await api("/api/v1/sach?q=Clean");
    assert.equal(res.status, 200);
    assert.equal(res.body.data[0].maSach, "S007");
    return "Header điều hướng /sach?q= và API lọc đúng S007";
  });

  await runCase("TC-10", "Giới hạn chọn tối đa 3 quyển trên trang Chi tiết sách", async () => {
    const code = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/views/ChiTietSach.vue"), "utf8");
    assert.ok(code.includes("const MAX_BOOKS_ALLOWED = 3"));
    assert.ok(code.includes("Math.min(book.value?.soLuongTon || 1, MAX_BOOKS_ALLOWED)"));
    return "ChiTietSach.vue giới hạn chọn tối đa min(soLuongTon, 3)";
  });

  await runCase("TC-11", "Kiểm soát không cho thêm vượt quá tồn kho hiện có", async () => {
    const detailCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/views/ChiTietSach.vue"), "utf8");
    const cartCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/views/Cart.vue"), "utf8");
    assert.ok(detailCode.includes("nextQty > book.value.soLuongTon"));
    assert.ok(cartCode.includes("qty >= stock"));
    return "Cả ChiTietSach.vue và Cart.vue chặn thêm vượt soQuyen";
  });

  await runCase("TC-12", "Thêm sách vào giỏ và đồng bộ số lượng hiển thị trên Header", async () => {
    const headerCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/components/AppHeader.vue"), "utf8");
    assert.ok(headerCode.includes('window.addEventListener("cart-updated", refreshCartData)'));
    assert.ok(headerCode.includes("Number(item.soLuong ?? item.SoLuong) || 1"));
    return "AppHeader đồng bộ tổng soLuong qua sự kiện cart-updated";
  });

  await runCase("TC-13", "Chặn tài khoản Nhân viên/Admin gửi yêu cầu mượn tại Giỏ hàng & API", async () => {
    const cartCode = fs.readFileSync(path.join(ROOT_DIR, "frontend/src/views/Cart.vue"), "utf8");
    assert.ok(cartCode.includes("if (!currentUser.value.maDocGia)"));
    const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();
    const apiRes = await api("/api/v1/yeucaumuonsach", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${nvToken}`,
      },
      body: JSON.stringify({
        maDocGia: "NV002",
        danhSachSach: [{ maSach: "S001", soLuong: 1 }],
        ngayHenTra: futureDate,
      }),
    });
    assert.equal(apiRes.status, 403);
    return "Chặn ở cả Cart.vue và tầng API (HTTP 403 cho tài khoản nhân viên)";
  });

  await runCase("TC-14", "Xác nhận và gửi yêu cầu mượn sách hợp lệ", async () => {
    const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();
    const createRes = await api("/api/v1/yeucaumuonsach", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dgToken}`,
      },
      body: JSON.stringify({
        maDocGia: "DG001",
        danhSachSach: [
          { maSach: "S001", tenSach: "Đắc Nhân Tâm", soLuong: 2 },
          { maSach: "S002", tenSach: "Nhà Giả Kim", soLuong: 1 },
        ],
        ngayHenTra: futureDate,
        ghiChu: "Test mượn hợp lệ",
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.trangThai, "DangCho");
    createdBorrowId = createRes.body.data._id;
    return `Tạo phiếu DangCho thành công (ID: ${createdBorrowId})`;
  });

  await runCase("TC-15", "Chặn gửi yêu cầu mượn khi chọn ngày hẹn trả trong quá khứ", async () => {
    const res = await api("/api/v1/yeucaumuonsach", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dgToken}`,
      },
      body: JSON.stringify({
        maDocGia: "DG001",
        danhSachSach: [{ maSach: "S001", soLuong: 1 }],
        ngayHenTra: "2020-01-01",
      }),
    });
    assert.equal(res.status, 400);
    return `HTTP 400 từ chối ngày hẹn trả quá khứ: ${res.body.message}`;
  });

  await runCase("TC-16", "Hiển thị đúng số lượng từng sách và tổng số quyển trong Lịch sử mượn", async () => {
    const histRes = await api("/api/v1/yeucaumuonsach/history/DG001", {
      headers: { Authorization: `Bearer ${dgToken}` },
    });
    assert.equal(histRes.status, 200);
    const created = histRes.body.data.find((r) => r._id === createdBorrowId);
    assert.ok(created);
    assert.equal(created.danhSachSach[0].soLuong, 2);
    assert.equal(created.danhSachSach[1].soLuong, 1);
    const total = created.danhSachSach.reduce((s, x) => s + x.soLuong, 0);
    assert.equal(total, 3);
    return "Lịch sử trả về đúng soLuong từng sách (2, 1) và tổng = 3";
  });

  await runCase("TC-17", "Hiển thị đúng trạng thái, thanh tiến trình 3 bước & cảnh báo quá hạn", async () => {
    const overdueReq = {
      trangThai: "DaDuyet",
      ngayHenTra: new Date(Date.now() - 2 * 86400000).toISOString(),
    };
    assert.equal(isOverdueBorrow(overdueReq), true);
    assert.equal(getBorrowStatusInfo("DaDuyet", overdueReq).text, "Quá hạn trả");
    assert.equal(getBorrowStatusInfo("DangCho").step, 1);
    assert.equal(getBorrowStatusInfo("DaDuyet").step, 2);
    assert.equal(getBorrowStatusInfo("DaTra").step, 3);
    return "Formatter nhận diện đúng Quá hạn trả và 3 bước tiến trình";
  });

  // TC-18..TC-25
  await runCase("TC-18", "Thêm đầu sách mới kèm tải lên ảnh bìa tại /sach/them", async () => {
    const form = new FormData();
    form.append("maSach", "S999");
    form.append("tenSach", "Sách Kiểm Thử");
    form.append("donGia", "100000");
    form.append("soQuyen", "5");
    form.append("namXuatBan", "2025");
    form.append("maNXB", "NXB001");
    form.append("tacGia", "QA Tester");
    form.append("HinhAnh", new Blob([Buffer.from("fake-jpg-1")], { type: "image/jpeg" }), "cover.jpg");

    const createRes = await api("/api/v1/sach", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    assert.equal(createRes.status, 201);
    createdBookId = createRes.body.data._id;
    createdBookImg = createRes.body.data.hinhAnh;
    assert.ok(createdBookImg.startsWith("/uploads/"));
    assert.ok(fs.existsSync(path.join(BACKEND_DIR, "public", createdBookImg)));
    return `Tạo S999 thành công kèm ảnh ${createdBookImg}`;
  });

  await runCase("TC-19", "Chỉnh sửa thông tin văn bản/số của sách tại /sach/sua/:id", async () => {
    const updRes = await api(`/api/v1/sach/${createdBookId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ tenSach: "Sách Kiểm Thử Cập Nhật", donGia: 150000 }),
    });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.data.tenSach, "Sách Kiểm Thử Cập Nhật");
    assert.equal(updRes.body.data.donGia, 150000);
    return "Cập nhật tên và đơn giá S999 thành công";
  });

  await runCase("TC-20", "Xóa đầu sách khỏi danh mục tại /admin/quanlysach", async () => {
    // Tạo sách tạm S998 để test xóa ngay trong TC-20, giữ S999 cho TC-33 đổi ảnh bìa
    const cr = await api("/api/v1/sach", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        maSach: "S998",
        tenSach: "Sách Test Xóa",
        donGia: 50000,
        soQuyen: 2,
        maNXB: "NXB001",
        tacGia: "QA",
      }),
    });
    assert.equal(cr.status, 201);
    const delRes = await api(`/api/v1/sach/${cr.body.data._id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delRes.status, 200);
    const check = await Sach.findById(cr.body.data._id);
    assert.equal(check, null);
    return "Xóa sách S998 thành công và kiểm tra mất khỏi CSDL";
  });

  await runCase("TC-21", "Thêm mới và Chỉnh sửa Nhà xuất bản (NXB999)", async () => {
    const cr = await api("/api/v1/nhaxuatban", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ maNXB: "NXB999", tenNXB: "NXB Kiểm Thử", diaChi: "CT" }),
    });
    assert.equal(cr.status, 201);
    createdNxbId = cr.body.data._id;

    const up = await api(`/api/v1/nhaxuatban/${createdNxbId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ tenNXB: "NXB Kiểm Thử Mới" }),
    });
    assert.equal(up.status, 200);
    return "Tạo mới và cập nhật NXB999 thành công";
  });

  await runCase("TC-22", "Xóa Nhà xuất bản (NXB999)", async () => {
    const del = await api(`/api/v1/nhaxuatban/${createdNxbId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(del.status, 200);
    const check = await NhaXuatBan.findById(createdNxbId);
    assert.equal(check, null);
    return "Xóa NXB999 khỏi CSDL thành công";
  });

  await runCase("TC-23", "Thêm mới và Chỉnh sửa Độc giả tại /admin/docgia (DG888)", async () => {
    const cr = await api("/api/v1/docgia", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        maDocGia: "DG888",
        hoLot: "Trần",
        tenDocGia: "Tám",
        email: "dg888@test.vn",
        dienThoai: "0988888888",
        password: "123456",
      }),
    });
    assert.equal(cr.status, 201);
    createdReaderId = cr.body.data._id;

    const up = await api(`/api/v1/docgia/${createdReaderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ dienThoai: "0977777777" }),
    });
    assert.equal(up.status, 200);

    await api(`/api/v1/docgia/${createdReaderId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return "Thêm, sửa và xóa Độc giả DG888 thành công";
  });

  // TC-26 (COR-01): Stock sync on approve & return (covers TC-24 + TC-26)
  await runCase("TC-24", "Thủ thư Duyệt và Xác nhận trả phiếu mượn", async () => {
    const approveRes = await api(`/api/v1/yeucaumuonsach/${createdBorrowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "DaDuyet" }),
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.trangThai, "DaDuyet");

    const afterApprove = await Sach.findOne({ MaSach: "S001" }).lean();
    assert.equal(afterApprove.SoQuyen, 10);

    const returnRes = await api(`/api/v1/yeucaumuonsach/${createdBorrowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "DaTra" }),
    });
    assert.equal(returnRes.status, 200);
    assert.equal(returnRes.body.data.trangThai, "DaTra");
    return "Chuyển trạng thái DangCho -> DaDuyet -> DaTra thành công";
  });

  await runCase("TC-25", "Thủ thư Từ chối phiếu mượn đang chờ duyệt", async () => {
    const pending = await YeuCauMuonSach.findOne({ TrangThai: "DangCho" }).lean();
    const res = await api(`/api/v1/yeucaumuonsach/${pending._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "TuChoi" }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.trangThai, "TuChoi");
    return "Từ chối phiếu DangCho -> TuChoi thành công";
  });

  await runCase("TC-26", "[COR-01] Đồng bộ tồn kho SoQuyen khi duyệt mượn và xác nhận trả sách", async () => {
    const afterReturn = await Sach.findOne({ MaSach: "S001" }).lean();
    assert.equal(afterReturn.SoQuyen, 12);

    // Thử duyệt phiếu cho sách hết hàng (S012 có SoQuyen = 0)
    const outReq = await YeuCauMuonSach.create({
      MaDocGia: "DG001",
      DanhSachSach: [{ MaSach: "S012", TenSach: "1984", SoLuong: 1 }],
      NgayHenTra: new Date(Date.now() + 3 * 86400000),
      TrangThai: "DangCho",
    });
    const failApprove = await api(`/api/v1/yeucaumuonsach/${outReq._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "DaDuyet" }),
    });
    assert.equal(failApprove.status, 400);
    const s012 = await Sach.findOne({ MaSach: "S012" }).lean();
    assert.equal(s012.SoQuyen, 0);
    return "Duyệt trừ kho, trả hoàn kho đúng (12->10->12) và chặn duyệt sách hết tồn (400)";
  });

  await runCase("TC-27", "[COR-01] Chặn chuyển trạng thái không hợp lệ (TuChoi/DaTra -> DaDuyet)", async () => {
    const rejected = await YeuCauMuonSach.findOne({ TrangThai: "TuChoi" }).lean();
    const res1 = await api(`/api/v1/yeucaumuonsach/${rejected._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "DaDuyet" }),
    });
    assert.equal(res1.status, 400);

    const res2 = await api(`/api/v1/yeucaumuonsach/${createdBorrowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nvToken}` },
      body: JSON.stringify({ trangThai: "DaDuyet" }),
    });
    assert.equal(res2.status, 400);
    return "HTTP 400 chặn chuyển ngược trạng thái đã kết thúc TuChoi/DaTra";
  });

  await runCase("TC-28", "[COR-02] Tìm kiếm sách theo tham số TenSach qua GET /api/sach", async () => {
    const res = await api("/api/sach?TenSach=Clean");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].maSach, "S007");
    return "HTTP 200, tìm thấy đúng S007 (Clean Code)";
  });

  await runCase("TC-29", "[COR-02] Tìm kiếm độc giả theo tham số ?Ten=Anh qua GET /api/docgia", async () => {
    const res = await api("/api/docgia?Ten=Anh", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].maDocGia, "DG001");
    return "HTTP 200, lọc chính xác độc giả DG001";
  });

  await runCase("TC-30", "[COR-03] Ngăn chặn ghi đè khi tạo sách hoặc NXB trùng mã", async () => {
    const dupBook = await api("/api/v1/sach", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ MaSach: "S001", TenSach: "Sách Ghi Đè", MaNXB: "NXB001", TacGia: "X" }),
    });
    assert.equal(dupBook.status, 409);

    const dupNxb = await api("/api/v1/nhaxuatban", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ maNXB: "NXB001", tenNXB: "NXB Ghi Đè" }),
    });
    assert.equal(dupNxb.status, 409);

    const orig = await Sach.findOne({ MaSach: "S001" }).lean();
    assert.equal(orig.TenSach, "Đắc Nhân Tâm");
    return "Trả về HTTP 409 Conflict và giữ nguyên bản ghi gốc";
  });

  await runCase("TC-31", "[COR-03] Truy xuất dữ liệu liên kết (.populate) sách và phiếu mượn", async () => {
    const s001 = await Sach.findOne({ MaSach: "S001" }).lean();
    const res = await api(`/api/v1/sach/${s001._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.thongTinNXB.tenNXB, "NXB Tổng Hợp");

    const borrowRes = await api("/api/v1/yeucaumuonsach", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(borrowRes.status, 200);
    assert.ok(borrowRes.body.data[0].thongTinDocGia?.tenDocGia);
    assert.ok(borrowRes.body.data[0].danhSachSach[0].thongTinSach?.tenSach);
    return "Populate virtual NXB, Độc giả và Sách đầy đủ";
  });

  await runCase("TC-32", "[COR-04] Xử lý ngoại lệ nhánh catch Controller dùng ApiError", async () => {
    const origFn = YeuCauMuonSachService.findByMaDocGia;
    YeuCauMuonSachService.findByMaDocGia = async () => {
      throw new Error("Simulated DB failure for TC-32");
    };
    try {
      const res = await api("/api/v1/yeucaumuonsach/history/DG001", {
        headers: { Authorization: `Bearer ${dgToken}` },
      });
      assert.equal(res.status, 500);
      assert.equal(res.body.success, false);
      assert.ok(res.body.message.includes("Lỗi khi lấy lịch sử mượn"));
      return `HTTP 500 JSON chuẩn qua ApiError: ${res.body.message}`;
    } finally {
      YeuCauMuonSachService.findByMaDocGia = origFn;
    }
  });

  await runCase("TC-33", "[COR-04] Cập nhật ảnh bìa mới khi chỉnh sửa sách", async () => {
    const form = new FormData();
    form.append("tenSach", "Sách Đã Đổi Ảnh");
    form.append("HinhAnh", new Blob([Buffer.from("new-cover-bytes")], { type: "image/jpeg" }), "new-cover.jpg");

    const res = await api(`/api/v1/sach/${createdBookId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    assert.equal(res.status, 200);
    const newImg = res.body.data.hinhAnh;
    assert.ok(newImg.startsWith("/uploads/"));
    assert.notEqual(newImg, createdBookImg);
    const uploadedPath2 = path.join(BACKEND_DIR, "public", newImg);
    assert.ok(fs.existsSync(uploadedPath2));

    // Dọn dẹp sách và ảnh test
    await api(`/api/v1/sach/${createdBookId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const oldPath = path.join(BACKEND_DIR, "public", createdBookImg);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    if (fs.existsSync(uploadedPath2)) fs.unlinkSync(uploadedPath2);
    return `Cập nhật ảnh bìa mới thành công (${newImg})`;
  });

  await runCase("TC-34", "[ADP-01] Chặn truy cập API quản trị khi thiếu Token hoặc sai vai trò", async () => {
    const noTokenDel = await api("/api/v1/sach/000000000000000000000000", { method: "DELETE" });
    assert.equal(noTokenDel.status, 401);

    const noTokenPut = await api(`/api/v1/yeucaumuonsach/${createdBorrowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trangThai: "DaDuyet" }),
    });
    assert.equal(noTokenPut.status, 401);

    const readerTryAdmin = await api("/api/v1/docgia", {
      headers: { Authorization: `Bearer ${dgToken}` },
    });
    assert.equal(readerTryAdmin.status, 403);
    return "Trả về 401 khi thiếu token và 403 khi Độc giả gọi API quản trị";
  });

  await runCase("TC-35", "[ADP-01] Bảo vệ mật khẩu trong API trả về và hash Bcrypt trong CSDL", async () => {
    const res = await api("/api/v1/docgia", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    for (const reader of res.body.data) {
      assert.equal("password" in reader, false);
    }

    const dbReaders = await DocGia.find().lean();
    const dbStaff = await NhanVien.find().lean();
    for (const r of dbReaders) {
      assert.match(r.password, /^\$2[aby]\$/);
    }
    for (const s of dbStaff) {
      assert.match(s.Password, /^\$2[aby]\$/);
    }
    return "100% tài khoản DocGia & NhanVien hash Bcrypt và ẩn khỏi JSON";
  });

  await runCase("TC-36", "[ADP-02] Đóng gói triển khai Docker, Compose, Nginx và .env.example", async () => {
    const required = [
      "docker-compose.yml",
      ".env.example",
      "backend/Dockerfile",
      "backend/.env.example",
      "frontend/Dockerfile",
      "frontend/nginx.conf",
    ];
    for (const rel of required) {
      assert.ok(fs.existsSync(path.join(ROOT_DIR, rel)), `Thiếu tệp ${rel}`);
    }
    const compose = fs.readFileSync(path.join(ROOT_DIR, "docker-compose.yml"), "utf8");
    assert.ok(compose.includes("mongo:") && compose.includes("backend:") && compose.includes("frontend:"));
    return "Đầy đủ 6 tệp cấu hình triển khai chuẩn hóa";
  });

  await runCase("TC-37", "[ADP-03] Nhất quán quy ước camelCase, envelope và /api/v1", async () => {
    const endpoints = ["/api/v1/sach", "/api/v1/nhaxuatban", "/api/v1/docgia", "/api/v1/yeucaumuonsach"];
    for (const ep of endpoints) {
      const res = await api(ep, { headers: { Authorization: `Bearer ${adminToken}` } });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("x-api-version"), "v1");
      assert.equal(res.body.success, true);
      assert.ok("data" in res.body && "meta" in res.body && "message" in res.body);
      assert.equal(res.body.meta.apiVersion, "v1");
      assert.equal(hasOnlyCamelKeys(res.body.data), true, `Khóa chưa chuẩn camelCase tại ${ep}`);
    }
    return "4 nhóm endpoint dùng chung envelope chuẩn, /api/v1 và camelCase";
  });

  await runCase("TC-38", "[PRF-01] Chỉ mục MongoDB sử dụng IXSCAN (không COLLSCAN)", async () => {
    const explainSach = await Sach.collection
      .find({ TenSach: /Code/ })
      .explain("executionStats");
    const explainBorrow = await YeuCauMuonSach.collection
      .find({ MaDocGia: "DG001", TrangThai: "DangCho" })
      .explain("executionStats");

    assert.equal(hasIXSCAN(explainSach.queryPlanner.winningPlan), true);
    assert.equal(hasIXSCAN(explainBorrow.queryPlanner.winningPlan), true);
    return "Cả hai truy vấn saches và yeucaumuonsaches đều dùng IXSCAN";
  });

  await runCase("TC-39", "[PRF-02] Tính năng Thống kê tổng hợp & Xuất báo cáo Excel/CSV", async () => {
    const overview = await api("/api/v1/thongke/overview", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(overview.status, 200);
    assert.ok(overview.body.data.summary.totalBooks >= 5);
    assert.ok(overview.body.data.summary.overdueCount >= 1);

    const xlsxRes = await api("/api/v1/thongke/export?type=muonsach&format=xlsx", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(xlsxRes.status, 200);
    assert.equal(xlsxRes.body.slice(0, 2).toString("utf8"), "PK");

    const csvRes = await api("/api/v1/thongke/export?type=sach&format=csv", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.body.toString("utf8").startsWith("\uFEFF"));
    return "Overview JSON, file .xlsx và .csv hợp lệ";
  });

  await runCase("TC-40", "[PRF-03] Kiểm soát số lượng mượn và ngày hẹn trả trực tiếp qua API", async () => {
    const res = await api("/api/v1/yeucaumuonsach", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dgToken}`,
      },
      body: JSON.stringify({
        MaDocGia: "DG001",
        DanhSachSach: [{ MaSach: "S001", SoLuong: 10 }],
        NgayHenTra: "2020-01-01",
      }),
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    return `HTTP 400 từ chối payload vi phạm: ${res.body.message}`;
  });

  await runCase("TC-41", "[PRV-01] Thống nhất kiến trúc MVC/Repository & bỏ module trùng lặp", async () => {
    const legacy = await api("/api/muonsach");
    assert.equal(legacy.status, 404);
    assert.equal(fs.existsSync(path.join(BACKEND_DIR, "app/models/TheoDoiMuonSach.js")), false);
    assert.equal(fs.existsSync(path.join(BACKEND_DIR, "app/repositories/base.repository.js")), true);
    assert.equal(fs.existsSync(path.join(BACKEND_DIR, "app/repositories/yeucaumuonsach.repository.js")), true);
    assert.equal(fs.existsSync(path.join(BACKEND_DIR, "app/services/auth.service.js")), true);
    return "/api/muonsach trả 404, lớp Repository & AuthService tách biệt rõ ràng";
  });

  await runCase("TC-42", "[PRV-02] Hệ thống ghi nhật ký tập trung (logs/) & tài liệu API (/api-docs)", async () => {
    const logsDir = path.join(BACKEND_DIR, "logs");
    assert.ok(fs.existsSync(path.join(logsDir, "app.log")));
    assert.ok(fs.existsSync(path.join(logsDir, "error.log")));
    assert.ok(fs.existsSync(path.join(logsDir, "audit.log")));

    const errorLog = fs.readFileSync(path.join(logsDir, "error.log"), "utf8");
    const auditLog = fs.readFileSync(path.join(logsDir, "audit.log"), "utf8");
    assert.ok(errorLog.includes("Simulated DB failure for TC-32"));
    assert.ok(auditLog.includes("UPDATE_BORROW_STATUS"));

    const docsHtml = await api("/api-docs");
    assert.equal(docsHtml.status, 200);
    assert.ok(docsHtml.body.toString("utf8").includes("QLThuVien API Documentation"));

    const docsJson = await api("/api-docs.json");
    assert.equal(docsJson.status, 200);
    assert.equal(docsJson.body.openapi, "3.0.3");
    return "Đã ghi nhận app.log, error.log, audit.log; /api-docs và /api-docs.json hoạt động";
  });

  const passed = results.filter((r) => r.status === "Pass").length;
  const failed = results.filter((r) => r.status === "Fail").length;
  console.log(`\n=== SUMMARY: ${passed} Passed / ${failed} Failed (Total ${results.length} test cases) ===`);

  if (process.env.WRITE_RESULTS_JSON) {
    fs.writeFileSync(
      process.env.WRITE_RESULTS_JSON,
      JSON.stringify({ timestamp: new Date().toISOString(), passed, failed, results }, null, 2),
      "utf8"
    );
  }

  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  if (failed > 0) process.exitCode = 1;
}

main().catch(async (err) => {
  console.error("Fatal test error:", err);
  if (server) server.close();
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
