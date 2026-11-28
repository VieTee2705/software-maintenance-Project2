const API_BASE_URL = "http://localhost:3000";

export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(num);
};

export const formatDate = (dateString) => {
  if (!dateString) return "Chưa cập nhật";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Không hợp lệ";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return "Chưa cập nhật";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Không hợp lệ";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getBookImageUrl = (imagePath) => {
  if (!imagePath) {
    return "https://placehold.co/400x560/f1f5f9/64748b?text=No+Image";
  }
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  return `${API_BASE_URL}${imagePath}`;
};

export const handleBookImageError = (event) => {
  event.target.src =
    "https://placehold.co/400x560/f1f5f9/64748b?text=No+Image";
};

export const resolvePublisherName = (book, publishers = []) => {
  if (!book) return "Đang cập nhật";
  if (book.thongTinNXB?.tenNXB) return book.thongTinNXB.tenNXB;
  const maNXB = book.maNXB ?? book.MaNXB;
  if (maNXB && typeof maNXB === "object" && maNXB.tenNXB) {
    return maNXB.tenNXB;
  }
  const found = publishers.find(
    (nxb) => nxb._id === maNXB || nxb.maNXB === maNXB
  );
  if (found?.tenNXB) return found.tenNXB;
  return "Chưa rõ nhà xuất bản";
};

export const resolveReaderInfo = (req, readers = []) => {
  const embedded = req?.thongTinDocGia || req?.ThongTinDocGia;
  if (embedded) {
    return {
      fullName: `${embedded.hoLot || ""} ${embedded.tenDocGia || ""}`.trim() || embedded.tenDocGia || "Độc giả",
      maDocGia: embedded.maDocGia || "",
      email: embedded.email || "",
      dienThoai: embedded.dienThoai || "",
    };
  }
  const key = req?.maDocGia ?? req?.MaDocGia;
  if (key && typeof key === "object") {
    return {
      fullName: `${key.hoLot || ""} ${key.tenDocGia || ""}`.trim() || key.tenDocGia || "Độc giả",
      maDocGia: key.maDocGia || "",
      email: key.email || "",
      dienThoai: key.dienThoai || "",
    };
  }
  if (key) {
    const found = readers.find((r) => r._id === key || r.maDocGia === key);
    if (found) {
      return {
        fullName: `${found.hoLot || ""} ${found.tenDocGia || ""}`.trim() || found.tenDocGia || "Độc giả",
        maDocGia: found.maDocGia || "",
        email: found.email || "",
        dienThoai: found.dienThoai || "",
      };
    }
  }
  return {
    fullName: "Độc giả chưa xác định",
    maDocGia: "",
    email: "",
    dienThoai: "",
  };
};

export const isOverdueBorrow = (req) => {
  const trangThai = req?.trangThai ?? req?.TrangThai;
  const ngayHenTra = req?.ngayHenTra ?? req?.NgayHenTra;
  if (!req || trangThai !== "DaDuyet" || !ngayHenTra) return false;
  const due = new Date(ngayHenTra);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

export const getBorrowStatusInfo = (status, req = null) => {
  if (req && isOverdueBorrow(req)) {
    return {
      text: "Quá hạn trả",
      description: "Đã quá ngày hẹn trả, vui lòng hoàn trả sách sớm",
      badgeClass: "status-badge status-overdue",
      icon: "fas fa-exclamation-triangle",
      step: 2,
    };
  }

  switch (status) {
    case "DangCho":
    case "ChoDuyet":
      return {
        text: "Đang chờ duyệt",
        description: "Yêu cầu đã được gửi, đang chờ thủ thư xác nhận",
        badgeClass: "status-badge status-pending",
        icon: "fas fa-clock",
        step: 1,
      };
    case "DaDuyet":
      return {
        text: "Đang mượn",
        description: "Thủ thư đã duyệt, bạn đang giữ sách",
        badgeClass: "status-badge status-borrowed",
        icon: "fas fa-book-reader",
        step: 2,
      };
    case "DaTra":
      return {
        text: "Đã trả",
        description: "Đã hoàn tất trả sách cho thư viện",
        badgeClass: "status-badge status-returned",
        icon: "fas fa-check-circle",
        step: 3,
      };
    case "TuChoi":
      return {
        text: "Từ chối",
        description: "Yêu cầu mượn sách không được chấp thuận",
        badgeClass: "status-badge status-rejected",
        icon: "fas fa-times-circle",
        step: 0,
      };
    default:
      return {
        text: status || "Không xác định",
        description: "Trạng thái không xác định",
        badgeClass: "status-badge status-neutral",
        icon: "fas fa-info-circle",
        step: 0,
      };
  }
};
