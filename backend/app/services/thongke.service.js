import Sach from "../models/Sach.js";
import DocGia from "../models/Docgia.js";
import NhaXuatBan from "../models/NhaXuatBan.js";
import YeuCauMuonSach from "../models/YeuCauMuonSach.js";

class ThongKeService {
  async getOverview() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [books, publishers, readersCount, requests, topBorrowed, monthlyStats] =
      await Promise.all([
        Sach.find().lean(),
        NhaXuatBan.find().lean(),
        DocGia.countDocuments(),
        YeuCauMuonSach.find().lean(),
        YeuCauMuonSach.aggregate([
          { $match: { TrangThai: { $in: ["DaDuyet", "DaTra"] } } },
          { $unwind: "$DanhSachSach" },
          {
            $group: {
              _id: "$DanhSachSach.MaSach",
              tenSach: { $first: "$DanhSachSach.TenSach" },
              totalBorrowed: { $sum: { $ifNull: ["$DanhSachSach.SoLuong", 1] } },
              requestCount: { $sum: 1 },
            },
          },
          { $sort: { totalBorrowed: -1 } },
          { $limit: 10 },
        ]),
        YeuCauMuonSach.aggregate([
          {
            $group: {
              _id: {
                year: { $year: "$NgayYeuCau" },
                month: { $month: "$NgayYeuCau" },
              },
              totalRequests: { $sum: 1 },
              approved: {
                $sum: { $cond: [{ $eq: ["$TrangThai", "DaDuyet"] }, 1, 0] },
              },
              returned: {
                $sum: { $cond: [{ $eq: ["$TrangThai", "DaTra"] }, 1, 0] },
              },
              rejected: {
                $sum: { $cond: [{ $eq: ["$TrangThai", "TuChoi"] }, 1, 0] },
              },
              overdue: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$TrangThai", "DaDuyet"] },
                        { $lt: ["$NgayHenTra", startOfToday] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          { $sort: { "_id.year": -1, "_id.month": -1 } },
          { $limit: 12 },
        ]),
      ]);

    const publisherMap = new Map();
    for (const p of publishers) {
      publisherMap.set(p.maNXB, p.tenNXB);
      publisherMap.set(String(p._id), p.tenNXB);
    }

    const totalCopies = books.reduce((sum, b) => sum + (Number(b.SoQuyen) || 0), 0);
    const outOfStockBooks = books.filter((b) => (Number(b.SoQuyen) || 0) <= 0).length;

    const statusCounts = { DangCho: 0, DaDuyet: 0, DaTra: 0, TuChoi: 0 };
    let overdueCount = 0;
    for (const req of requests) {
      if (statusCounts[req.TrangThai] !== undefined) {
        statusCounts[req.TrangThai]++;
      } else if (req.TrangThai === "ChoDuyet") {
        statusCounts.DangCho++;
      }
      if (
        req.TrangThai === "DaDuyet" &&
        req.NgayHenTra &&
        new Date(req.NgayHenTra) < startOfToday
      ) {
        overdueCount++;
      }
    }

    const inventoryByPublisherMap = new Map();
    for (const book of books) {
      const publisherName = publisherMap.get(book.MaNXB) || book.MaNXB || "Khác";
      const cur = inventoryByPublisherMap.get(publisherName) || {
        tenNXB: publisherName,
        totalTitles: 0,
        totalCopies: 0,
      };
      cur.totalTitles += 1;
      cur.totalCopies += Number(book.SoQuyen) || 0;
      inventoryByPublisherMap.set(publisherName, cur);
    }

    return {
      summary: {
        totalBooks: books.length,
        totalCopies,
        outOfStockBooks,
        totalPublishers: publishers.length,
        totalReaders: readersCount,
        totalBorrowRequests: requests.length,
        overdueCount,
        overdueRate:
          statusCounts.DaDuyet > 0
            ? Number(((overdueCount / statusCounts.DaDuyet) * 100).toFixed(2))
            : 0,
        statusCounts,
      },
      topBorrowedBooks: topBorrowed.map((item) => ({
        maSach: item._id,
        tenSach: item.tenSach,
        totalBorrowed: item.totalBorrowed,
        requestCount: item.requestCount,
      })),
      monthlyBorrowStats: monthlyStats.map((m) => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
        totalRequests: m.totalRequests,
        approved: m.approved,
        returned: m.returned,
        rejected: m.rejected,
        overdue: m.overdue,
      })),
      inventoryByPublisher: Array.from(inventoryByPublisherMap.values()),
    };
  }

  async getExportData(type = "muonsach") {
    if (type === "sach") {
      const [books, publishers] = await Promise.all([
        Sach.find().sort({ MaSach: 1 }).lean(),
        NhaXuatBan.find().lean(),
      ]);
      const pubMap = new Map();
      for (const p of publishers) {
        pubMap.set(p.maNXB, p.tenNXB);
        pubMap.set(String(p._id), p.tenNXB);
      }
      return {
        sheetName: "DanhSachSach",
        fileBase: "bao-cao-sach",
        headers: [
          "Mã Sách",
          "Tên Sách",
          "Tác Giả",
          "Nhà Xuất Bản",
          "Năm XB",
          "Đơn Giá (VNĐ)",
          "Tồn Kho (Quyển)",
        ],
        rows: books.map((b) => [
          b.MaSach,
          b.TenSach,
          b.TacGia || "",
          pubMap.get(b.MaNXB) || b.MaNXB || "",
          b.NamXuatBan || "",
          Number(b.DonGia) || 0,
          Number(b.SoQuyen) || 0,
        ]),
      };
    }

    if (type === "docgia") {
      const readers = await DocGia.find().select("-password").sort({ maDocGia: 1 }).lean();
      return {
        sheetName: "DanhSachDocGia",
        fileBase: "bao-cao-doc-gia",
        headers: [
          "Mã Độc Giả",
          "Họ Lót",
          "Tên",
          "Giới Tính",
          "Email",
          "Điện Thoại",
          "Địa Chỉ",
          "Ngày Sinh",
        ],
        rows: readers.map((r) => [
          r.maDocGia,
          r.hoLot,
          r.tenDocGia,
          r.gioiTinh || "Nam",
          r.email,
          r.dienThoai || "",
          r.diaChi || "",
          r.ngaySinh ? new Date(r.ngaySinh).toISOString().slice(0, 10) : "",
        ]),
      };
    }

    const [requests, readers] = await Promise.all([
      YeuCauMuonSach.find().sort({ NgayYeuCau: -1 }).lean(),
      DocGia.find().select("-password").lean(),
    ]);
    const readerMap = new Map();
    for (const r of readers) {
      readerMap.set(r.maDocGia, r);
      readerMap.set(String(r._id), r);
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return {
      sheetName: "BaoCaoMuonTra",
      fileBase: "bao-cao-muon-tra",
      headers: [
        "Mã Phiếu",
        "Mã Độc Giả",
        "Họ Tên Độc Giả",
        "Danh Sách Sách",
        "Tổng Số Quyển",
        "Ngày Yêu Cầu",
        "Ngày Hẹn Trả",
        "Trạng Thái",
        "Quá Hạn",
      ],
      rows: requests.map((req) => {
        const reader = readerMap.get(req.MaDocGia);
        const fullName = reader
          ? `${reader.hoLot || ""} ${reader.tenDocGia || ""}`.trim()
          : "Không xác định";
        const totalQty = (req.DanhSachSach || []).reduce(
          (s, b) => s + (Number(b.SoLuong) || 1),
          0
        );
        const booksText = (req.DanhSachSach || [])
          .map((b) => `${b.MaSach} (${b.SoLuong || 1})`)
          .join("; ");
        const isOverdue =
          req.TrangThai === "DaDuyet" &&
          req.NgayHenTra &&
          new Date(req.NgayHenTra) < todayStart;

        return [
          String(req._id),
          reader?.maDocGia || req.MaDocGia,
          fullName,
          booksText,
          totalQty,
          req.NgayYeuCau ? new Date(req.NgayYeuCau).toISOString().slice(0, 10) : "",
          req.NgayHenTra ? new Date(req.NgayHenTra).toISOString().slice(0, 10) : "",
          req.TrangThai,
          isOverdue ? "Quá hạn" : "Không",
        ];
      }),
    };
  }
}

export default new ThongKeService();
