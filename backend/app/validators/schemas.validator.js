export const MAX_BOOKS_ALLOWED = 3;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{9,12}$/;

function isNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}

function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function validateBorrowRequestCreate(body = {}) {
  const errors = [];
  const maDocGia = body.MaDocGia ?? body.maDocGia;
  const danhSachSach = body.DanhSachSach ?? body.danhSachSach;
  const ngayHenTra = body.NgayHenTra ?? body.ngayHenTra;

  if (!isNonEmptyString(maDocGia)) {
    errors.push("MaDocGia là bắt buộc");
  }

  if (!Array.isArray(danhSachSach) || danhSachSach.length === 0) {
    errors.push("DanhSachSach phải là mảng chứa ít nhất 1 đầu sách");
  } else {
    let totalQty = 0;
    danhSachSach.forEach((item, index) => {
      const maSach = item?.MaSach ?? item?.maSach;
      const soLuong = Number(item?.SoLuong ?? item?.soLuong ?? 1);
      if (!isNonEmptyString(maSach)) {
        errors.push(`Sách ở vị trí ${index + 1} thiếu MaSach`);
      }
      if (!Number.isInteger(soLuong) || soLuong <= 0) {
        errors.push(`Số lượng sách '${maSach || index + 1}' phải là số nguyên dương`);
      } else {
        totalQty += soLuong;
      }
    });

    if (totalQty > MAX_BOOKS_ALLOWED) {
      errors.push(
        `Tổng số lượng sách mượn (${totalQty}) vượt quá giới hạn tối đa ${MAX_BOOKS_ALLOWED} quyển`
      );
    }
  }

  if (ngayHenTra !== undefined && ngayHenTra !== null && ngayHenTra !== "") {
    const dueDate = new Date(ngayHenTra);
    if (Number.isNaN(dueDate.getTime())) {
      errors.push("NgayHenTra không đúng định dạng ngày hợp lệ");
    } else {
      const dueDay = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate()
      );
      if (dueDay < getStartOfToday()) {
        errors.push("NgayHenTra không được nhỏ hơn ngày hiện tại");
      }
    }
  }

  return errors;
}

export function validateBorrowStatusUpdate(body = {}) {
  const errors = [];
  const trangThai = body.TrangThai ?? body.trangThai;
  if (!["DaDuyet", "DaTra", "TuChoi"].includes(trangThai)) {
    errors.push("TrangThai phải thuộc một trong các giá trị: DaDuyet, DaTra, TuChoi");
  }
  return errors;
}

export function validateReaderPayload(body = {}, isUpdate = false) {
  const errors = [];
  const hoLot = body.hoLot ?? body.HoLot;
  const tenDocGia = body.tenDocGia ?? body.TenDocGia;
  const email = body.email ?? body.Email;
  const password = body.password ?? body.Password;
  const dienThoai = body.dienThoai ?? body.DienThoai;
  const gioiTinh = body.gioiTinh ?? body.GioiTinh ?? body.phai;

  if (!isUpdate) {
    if (!isNonEmptyString(hoLot)) errors.push("Họ lót (hoLot) là bắt buộc");
    if (!isNonEmptyString(tenDocGia)) errors.push("Tên độc giả (tenDocGia) là bắt buộc");
    if (!isNonEmptyString(email)) errors.push("Email là bắt buộc");
    if (!isNonEmptyString(password) || String(password).length < 6) {
      errors.push("Mật khẩu phải có ít nhất 6 ký tự");
    }
  }

  if (email !== undefined && (!isNonEmptyString(email) || !EMAIL_REGEX.test(email))) {
    errors.push("Email không đúng định dạng");
  }

  if (dienThoai !== undefined && dienThoai !== "" && !PHONE_REGEX.test(String(dienThoai))) {
    errors.push("Số điện thoại phải gồm 9–12 chữ số");
  }

  if (gioiTinh !== undefined && !["Nam", "Nu", "Nữ", "Khac"].includes(gioiTinh)) {
    errors.push("Giới tính phải là Nam, Nu hoặc Khac");
  }

  return errors;
}

export function validateBookPayload(body = {}, isUpdate = false) {
  const errors = [];
  const maSach = body.MaSach ?? body.maSach;
  const tenSach = body.TenSach ?? body.tenSach;
  const donGia = body.DonGia ?? body.donGia;
  const soQuyen = body.SoQuyen ?? body.soQuyen;
  const namXuatBan = body.NamXuatBan ?? body.namXuatBan;

  if (!isUpdate) {
    if (!isNonEmptyString(maSach)) errors.push("MaSach không được để trống");
    if (!isNonEmptyString(tenSach)) errors.push("TenSach không được để trống");
  }

  if (donGia !== undefined && donGia !== "") {
    const num = Number(donGia);
    if (Number.isNaN(num) || num < 0) errors.push("DonGia phải là số >= 0");
  }

  if (soQuyen !== undefined && soQuyen !== "") {
    const num = Number(soQuyen);
    if (!Number.isInteger(num) || num < 0) errors.push("SoQuyen phải là số nguyên >= 0");
  }

  if (namXuatBan !== undefined && namXuatBan !== "") {
    const num = Number(namXuatBan);
    if (!Number.isInteger(num) || num < 1800 || num > 2100) {
      errors.push("NamXuatBan phải nằm trong khoảng 1800–2100");
    }
  }

  return errors;
}

export function validatePublisherPayload(body = {}, isUpdate = false) {
  const errors = [];
  const maNXB = body.maNXB ?? body.MaNXB;
  const tenNXB = body.tenNXB ?? body.TenNXB;

  if (!isUpdate) {
    if (!isNonEmptyString(maNXB)) errors.push("maNXB là bắt buộc");
    if (!isNonEmptyString(tenNXB)) errors.push("tenNXB là bắt buộc");
  } else if (tenNXB !== undefined && !isNonEmptyString(tenNXB)) {
    errors.push("tenNXB không được để trống");
  }

  return errors;
}

export function validateStaffPayload(body = {}, isUpdate = false) {
  const errors = [];
  const msnv = body.MSNV ?? body.msnv;
  const hoTenNV = body.HoTenNV ?? body.hoTenNV;
  const password = body.Password ?? body.password;
  const soDienThoai = body.SoDienThoai ?? body.soDienThoai;
  const chucvu = body.Chucvu ?? body.chucVu;

  if (!isUpdate) {
    if (!isNonEmptyString(msnv)) errors.push("MSNV là bắt buộc");
    if (!isNonEmptyString(hoTenNV)) errors.push("HoTenNV là bắt buộc");
    if (!isNonEmptyString(password) || String(password).length < 8) {
      errors.push("Password nhân viên phải có ít nhất 8 ký tự");
    }
  }

  if (soDienThoai !== undefined && !PHONE_REGEX.test(String(soDienThoai))) {
    errors.push("SoDienThoai phải gồm 9–12 chữ số");
  }

  if (chucvu !== undefined && !["admin", "nhanvien"].includes(chucvu)) {
    errors.push("Chucvu phải là admin hoặc nhanvien");
  }

  return errors;
}
