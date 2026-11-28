// app/services/sach.service.js
import mongoose from "mongoose";
import Sach from "../models/Sach.js";
import NhaXuatBan from "../models/NhaXuatBan.js";
import ApiError from "../api-error.js";

class SachService {
  /**
   * Tạo mới sách (từ chối nếu trùng MaSach)
   * @param {object} payload Dữ liệu sách
   * @returns {Promise<object>}
   */
  async create(payload) {
    try {
      const existing = await Sach.findOne({ MaSach: payload.MaSach });
      if (existing) {
        throw new ApiError(409, `Mã sách '${payload.MaSach}' đã tồn tại.`);
      }

      const sach = new Sach(payload);
      return await sach.save();
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error.code === 11000) {
        throw new ApiError(409, `Mã sách '${payload.MaSach}' đã tồn tại.`);
      }
      if (error.name === "ValidationError") {
        throw new ApiError(400, error.message);
      }
      throw new ApiError(500, "Lỗi khi tạo sách: " + error.message);
    }
  }

  async _resolvePublisherFallback(doc) {
    if (!doc || doc.thongTinNXB || !doc.MaNXB) return doc;
    if (!mongoose.Types.ObjectId.isValid(doc.MaNXB)) return doc;

    const nxb = await NhaXuatBan.findById(doc.MaNXB).select("maNXB tenNXB diaChi -_id").lean();
    if (!nxb) return doc;

    const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
    plain.thongTinNXB = nxb;
    return plain;
  }

  /**
   * Tìm kiếm sách
   * @param {object} filter Bộ lọc
   * @returns {Promise<Array>}
   */
  async find(filter) {
    const docs = await Sach.find(filter).populate({
      path: "thongTinNXB",
      select: "maNXB tenNXB diaChi -_id",
    });
    return await Promise.all(docs.map((doc) => this._resolvePublisherFallback(doc)));
  }

  /**
   * Tìm theo Tên Sách
   * @param {string} ten Tên sách
   * @returns {Promise<Array>}
   */
  async findByTenSach(ten) {
    const escaped = String(ten).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return await this.find({
      TenSach: { $regex: new RegExp(escaped), $options: "i" },
    });
  }

  /**
   * Tìm theo ID
   * @param {string} id ID của tài liệu
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await Sach.findById(id).populate({
      path: "thongTinNXB",
      select: "maNXB tenNXB diaChi -_id",
    });
    return await this._resolvePublisherFallback(doc);
  }

  /**
   * Cập nhật sách
   * @param {string} id ID của tài liệu
   * @param {object} payload Dữ liệu cập nhật
   * @returns {Promise<object|null>}
   */
  async update(id, payload) {
    if (payload.MaSach) {
      // Không cho cập nhật mã
      delete payload.MaSach;
    }
    return await Sach.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Xóa sách
   * @param {string} id ID của tài liệu
   * @returns {Promise<object|null>}
   */
  async delete(id) {
    return await Sach.findByIdAndDelete(id);
  }

  /**
   * Xóa tất cả
   * @returns {Promise<number>}
   */
  async deleteAll() {
    const result = await Sach.deleteMany({});
    return result.deletedCount;
  }
}

export default new SachService();
