// app/services/docgia.service.js
import DocGia from "../models/Docgia.js";
import ApiError from "../api-error.js";

class DocGiaService {
  // Tạo mới độc giả (mã hóa password qua pre('save') và không trả về password)
  async create(payload) {
    const maDocGia = payload.maDocGia || "DG" + Date.now();

    const docGiaData = {
      ...payload,
      maDocGia,
    };

    try {
      const existing = await DocGia.findOne({
        $or: [{ maDocGia }, { email: payload.email }],
      });
      if (existing) {
        throw new ApiError(409, "Mã độc giả hoặc email đã tồn tại.");
      }

      const docGia = new DocGia(docGiaData);
      const saved = await docGia.save();
      return saved.toObject();
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error.code === 11000) {
        throw new ApiError(409, "Email hoặc mã độc giả đã tồn tại.");
      }
      if (error.name === "ValidationError") {
        throw new ApiError(400, error.message);
      }
      throw new ApiError(500, "Lỗi khi tạo độc giả: " + error.message);
    }
  }
  /**
   * Tìm kiếm độc giả
   * @param {object} filter Bộ lọc
   * @returns {Promise<Array>}
   */
  async find(filter) {
    return await DocGia.find(filter).select("-password");
  }

  /**
   * Tìm theo Tên
   * @param {string} ten Tên độc giả
   * @returns {Promise<Array>}
   */
  async findByTen(ten) {
    const escaped = String(ten).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    return await this.find({
      $or: [{ tenDocGia: regex }, { hoLot: regex }, { maDocGia: regex }],
    });
  }

  /**
   * Tìm theo ID
   * @param {string} id ID của tài liệu
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    return await DocGia.findById(id).select("-password");
  }

  /**
   * Tìm theo Mã Độc Giả
   * @param {string} maDocGia Mã độc giả
   * @returns {Promise<object|null>}
   */
  async findByMaDocGia(maDocGia) {
    return await DocGia.findOne({ maDocGia }).select("-password");
  }

  /**
   * Cập nhật độc giả
   * @param {string} id ID của tài liệu
   * @param {object} payload Dữ liệu cập nhật
   * @returns {Promise<object|null>}
   */
  async update(id, payload) {
    const safePayload = { ...payload };
    if (safePayload.maDocGia) {
      delete safePayload.maDocGia;
    }
    return await DocGia.findByIdAndUpdate(id, safePayload, {
      new: true,
      runValidators: true,
    }).select("-password");
  }

  /**
   * Xóa độc giả
   * @param {string} id ID của tài liệu
   * @returns {Promise<object|null>}
   */
  async delete(id) {
    return await DocGia.findByIdAndDelete(id);
  }

  /**
   * Xóa tất cả
   * @returns {Promise<number>}
   */
  async deleteAll() {
    const result = await DocGia.deleteMany({});
    return result.deletedCount;
  }
}

export default new DocGiaService();
