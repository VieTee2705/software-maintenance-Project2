// services/yeucaumuonsach.service.js
import mongoose from "mongoose";
import YeuCauMuonSach from "../models/YeuCauMuonSach.js";
import Sach from "../models/Sach.js";
import ApiError from "../api-error.js";

const VALID_TRANSITIONS = {
  DangCho: ["DaDuyet", "TuChoi"],
  ChoDuyet: ["DaDuyet", "TuChoi"],
  DaDuyet: ["DaTra"],
  DaTra: [],
  TuChoi: [],
};

class YeuCauMuonSachService {
  async create(data) {
    const danhSachSach = Array.isArray(data?.DanhSachSach)
      ? data.DanhSachSach
      : [];
    const bookQuantities = this._aggregateBookQuantities(danhSachSach);

    let totalRequested = 0;
    for (const [maSach, qty] of bookQuantities.entries()) {
      totalRequested += qty;
      const book = await Sach.findOne({ MaSach: maSach });
      if (!book) {
        throw new ApiError(404, `Không tìm thấy sách có mã '${maSach}'`);
      }
      if (book.SoQuyen < qty) {
        throw new ApiError(
          400,
          `Sách "${book.TenSach}" (${maSach}) chỉ còn ${book.SoQuyen} quyển, không đủ cho yêu cầu (${qty})`
        );
      }
    }

    if (totalRequested > 3) {
      throw new ApiError(
        400,
        `Tổng số lượng sách mượn (${totalRequested}) vượt quá tối đa 3 quyển`
      );
    }

    const newYeuCau = new YeuCauMuonSach({
      ...data,
      TrangThai: "DangCho",
    });
    return await newYeuCau.save();
  }

  async findAll() {
    return await YeuCauMuonSach.find()
      .populate("ThongTinDocGia")
      .populate("DanhSachSach.ThongTinSach")
      .sort({ NgayYeuCau: -1 });
  }

  _aggregateBookQuantities(danhSachSach = []) {
    const totals = new Map();
    for (const item of danhSachSach) {
      const qty = Number(item?.SoLuong ?? 1);
      if (!item?.MaSach || !Number.isInteger(qty) || qty <= 0) {
        throw new ApiError(400, "Thông tin sách hoặc số lượng mượn không hợp lệ");
      }
      totals.set(item.MaSach, (totals.get(item.MaSach) || 0) + qty);
    }
    return totals;
  }

  async _decrementStockAtomically(bookQuantities) {
    const decremented = [];
    try {
      for (const [maSach, qty] of bookQuantities.entries()) {
        const existingBook = await Sach.findOne({ MaSach: maSach });
        if (!existingBook) {
          throw new ApiError(404, `Không tìm thấy sách có mã '${maSach}' trong kho`);
        }
        const updatedBook = await Sach.findOneAndUpdate(
          { MaSach: maSach, SoQuyen: { $gte: qty } },
          { $inc: { SoQuyen: -qty } },
          { new: true }
        );
        if (!updatedBook) {
          throw new ApiError(
            400,
            `Sách "${existingBook.TenSach}" (${maSach}) không đủ tồn kho (còn ${existingBook.SoQuyen}, yêu cầu ${qty})`
          );
        }
        decremented.push({ MaSach: maSach, qty });
      }
      return decremented;
    } catch (error) {
      // Hoàn trả lại số lượng đã trừ nếu có sách phía sau không đủ tồn kho
      await this._rollbackStock(decremented);
      throw error;
    }
  }

  async _rollbackStock(entries) {
    for (const entry of entries) {
      await Sach.findOneAndUpdate(
        { MaSach: entry.MaSach },
        { $inc: { SoQuyen: entry.qty } }
      );
    }
  }

  async _incrementStock(bookQuantities) {
    for (const [maSach, qty] of bookQuantities.entries()) {
      await Sach.findOneAndUpdate(
        { MaSach: maSach },
        { $inc: { SoQuyen: qty } }
      );
    }
  }

  async updateStatus(id, trangThai) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, "Mã phiếu mượn không hợp lệ");
    }
    if (!trangThai || !["DaDuyet", "DaTra", "TuChoi"].includes(trangThai)) {
      throw new ApiError(
        400,
        "Trạng thái cập nhật không hợp lệ (chỉ chấp nhận: DaDuyet, DaTra, TuChoi)"
      );
    }

    const request = await YeuCauMuonSach.findById(id);
    if (!request) {
      throw new ApiError(404, "Không tìm thấy yêu cầu mượn sách");
    }

    const currentStatus = request.TrangThai;
    const allowedNext = VALID_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(trangThai)) {
      throw new ApiError(
        400,
        `Không thể chuyển trạng thái phiếu từ '${currentStatus}' sang '${trangThai}'`
      );
    }

    const bookQuantities = this._aggregateBookQuantities(request.DanhSachSach);

    if (trangThai === "DaDuyet") {
      if (bookQuantities.size === 0) {
        throw new ApiError(400, "Phiếu mượn không có đầu sách nào để duyệt");
      }
      const decremented = await this._decrementStockAtomically(bookQuantities);
      const updatedRequest = await YeuCauMuonSach.findOneAndUpdate(
        { _id: id, TrangThai: currentStatus },
        { TrangThai: "DaDuyet" },
        { new: true }
      );
      if (!updatedRequest) {
        await this._rollbackStock(decremented);
        throw new ApiError(409, "Trạng thái phiếu mượn đã thay đổi trước đó");
      }
      return updatedRequest;
    }

    if (trangThai === "DaTra") {
      const updatedRequest = await YeuCauMuonSach.findOneAndUpdate(
        { _id: id, TrangThai: "DaDuyet" },
        { TrangThai: "DaTra" },
        { new: true }
      );
      if (!updatedRequest) {
        throw new ApiError(409, "Phiếu mượn không còn ở trạng thái đang mượn");
      }
      await this._incrementStock(bookQuantities);
      return updatedRequest;
    }

    const updatedRequest = await YeuCauMuonSach.findOneAndUpdate(
      { _id: id, TrangThai: currentStatus },
      { TrangThai: "TuChoi" },
      { new: true }
    );
    if (!updatedRequest) {
      throw new ApiError(409, "Trạng thái phiếu mượn đã thay đổi trước đó");
    }
    return updatedRequest;
  }

  async findByMaDocGia(maDocGia) {
    return await YeuCauMuonSach.find({ MaDocGia: maDocGia })
      .populate({
        path: "DanhSachSach.ThongTinSach",
        select: "TenSach HinhAnh DonGia TacGia",
      })
      .sort({ NgayYeuCau: -1 });
  }
}

export default new YeuCauMuonSachService();
