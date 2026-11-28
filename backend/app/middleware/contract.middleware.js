import mongoose from "mongoose";

const KEY_OVERRIDES = {
  _id: "_id",
  __v: "__v",
  MSNV: "msnv",
  msnv: "msnv",
  Chucvu: "chucVu",
  ChucVu: "chucVu",
  Diachi: "diaChi",
  MaNXB: "maNXB",
  maNXB: "maNXB",
  TenNXB: "tenNXB",
  tenNXB: "tenNXB",
  ThongTinNXB: "thongTinNXB",
  thongTinNXB: "thongTinNXB",
  phai: "gioiTinh",
  GioiTinh: "gioiTinh",
  gioiTinh: "gioiTinh",
};

function toCamelKey(key) {
  if (KEY_OVERRIDES[key]) return KEY_OVERRIDES[key];
  if (!key || typeof key !== "string") return key;
  return key.charAt(0).toLowerCase() + key.slice(1);
}

/**
 * Chuẩn hóa đệ quy các khóa đối tượng phản hồi sang camelCase nhất quán
 */
export function normalizeResponseData(value) {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof mongoose.Types.ObjectId) return value.toString();
  if (Buffer.isBuffer(value)) return value;

  if (Array.isArray(value)) {
    return value.map((item) => normalizeResponseData(item));
  }

  if (typeof value === "object") {
    const plain =
      typeof value.toObject === "function" ? value.toObject({ virtuals: true }) : value;

    const result = {};
    for (const [key, val] of Object.entries(plain)) {
      if (key === "__v" || key === "password" || key === "Password" || key === "id") {
        // Giữ 'id' ảo của Mongoose nếu có, hoặc bỏ trường nhạy cảm/thừa
        if (key === "password" || key === "Password" || key === "__v") continue;
      }
      const camelKey = toCamelKey(key);
      // Nếu trùng khóa (vd: id và _id), ưu tiên giá trị không rỗng
      if (result[camelKey] === undefined) {
        result[camelKey] = normalizeResponseData(val);
      }
    }
    return result;
  }

  return value;
}

function mapAliases(target, aliases) {
  if (!target || typeof target !== "object") return;
  for (const [fromKey, toKey] of Object.entries(aliases)) {
    if (target[toKey] === undefined && target[fromKey] !== undefined) {
      target[toKey] = target[fromKey];
    }
  }
}

/**
 * Chuẩn hóa dữ liệu đầu vào (chấp nhận cả camelCase và PascalCase)
 */
export const normalizeRequestPayload = (req, _res, next) => {
  const url = `${req.baseUrl || ""}${req.path || ""}`.toLowerCase();
  const body = req.body;

  if (body && typeof body === "object" && !Array.isArray(body)) {
    if (url.includes("/sach")) {
      mapAliases(body, {
        maSach: "MaSach",
        tenSach: "TenSach",
        donGia: "DonGia",
        soQuyen: "SoQuyen",
        namXuatBan: "NamXuatBan",
        maNXB: "MaNXB",
        tacGia: "TacGia",
        hinhAnh: "HinhAnh",
        moTa: "MoTa",
      });
    } else if (url.includes("/nhaxuatban")) {
      mapAliases(body, {
        MaNXB: "maNXB",
        TenNXB: "tenNXB",
        DiaChi: "diaChi",
      });
    } else if (url.includes("/docgia")) {
      mapAliases(body, {
        MaDocGia: "maDocGia",
        HoLot: "hoLot",
        TenDocGia: "tenDocGia",
        DiaChi: "diaChi",
        DienThoai: "dienThoai",
        Email: "email",
        Password: "password",
        GioiTinh: "gioiTinh",
        phai: "gioiTinh",
        NgaySinh: "ngaySinh",
      });
    } else if (url.includes("/nhanvien")) {
      mapAliases(body, {
        msnv: "MSNV",
        hoTenNV: "HoTenNV",
        password: "Password",
        chucVu: "Chucvu",
        chucvu: "Chucvu",
        diaChi: "Diachi",
        soDienThoai: "SoDienThoai",
      });
    } else if (url.includes("/yeucaumuonsach")) {
      mapAliases(body, {
        maDocGia: "MaDocGia",
        danhSachSach: "DanhSachSach",
        ngayHenTra: "NgayHenTra",
        ghiChu: "GhiChu",
        trangThai: "TrangThai",
      });
      if (Array.isArray(body.DanhSachSach)) {
        body.DanhSachSach = body.DanhSachSach.map((item) => {
          if (!item || typeof item !== "object") return item;
          const copy = { ...item };
          mapAliases(copy, {
            maSach: "MaSach",
            tenSach: "TenSach",
            soLuong: "SoLuong",
          });
          return copy;
        });
      }
    }
  }

  next();
};

/**
 * Middleware bọc phản hồi JSON theo chuẩn Envelope { success, message, data, meta }
 */
export const responseEnvelopeMiddleware = (req, res, next) => {
  res.setHeader("X-API-Version", "v1");

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    // Không bọc lại nếu đã ở định dạng envelope chuẩn
    if (
      body &&
      typeof body === "object" &&
      !Array.isArray(body) &&
      typeof body.success === "boolean" &&
      "meta" in body
    ) {
      return originalJson(body);
    }

    const isError = res.statusCode >= 400;
    const meta = {
      apiVersion: "v1",
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    };

    if (isError) {
      const message =
        (body && typeof body === "object" && body.message) || "Yêu cầu thất bại";
      return originalJson({
        success: false,
        message,
        error: {
          statusCode: res.statusCode,
          details: body?.details || body?.error || null,
        },
        meta,
      });
    }

    let message = "Thành công";
    let payloadData = body;

    if (body && typeof body === "object" && !Array.isArray(body)) {
      if (typeof body.message === "string") {
        message = body.message;
        if ("document" in body && Object.keys(body).length === 2) {
          payloadData = body.document;
        } else if ("data" in body && Object.keys(body).length === 2) {
          payloadData = body.data;
        } else if (!("token" in body) && !("user" in body)) {
          const { message: _omit, ...rest } = body;
          payloadData = Object.keys(rest).length > 0 ? rest : null;
        } else {
          const { message: _omit, ...rest } = body;
          payloadData = rest;
        }
      }
    }

    const normalized = normalizeResponseData(payloadData);
    if (Array.isArray(normalized)) {
      meta.total = normalized.length;
    }

    return originalJson({
      success: true,
      message,
      data: normalized,
      meta,
    });
  };

  next();
};
