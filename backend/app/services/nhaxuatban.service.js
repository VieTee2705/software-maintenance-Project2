// app/services/nhaxuatban.service.js
import NhaXuatBan from '../models/NhaXuatBan.js';
import ApiError from '../api-error.js';

class NhaXuatBanService {
    /**
     * Tạo mới NXB (từ chối nếu trùng maNXB)
     * @param {object} payload Dữ liệu NXB
     * @returns {Promise<object>}
     */
    async create(payload) {
        try {
            const existing = await NhaXuatBan.findOne({ maNXB: payload.maNXB });
            if (existing) {
                throw new ApiError(409, `Mã nhà xuất bản '${payload.maNXB}' đã tồn tại.`);
            }

            const nxb = new NhaXuatBan(payload);
            return await nxb.save();
        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error.code === 11000) {
                throw new ApiError(409, `Mã nhà xuất bản '${payload.maNXB}' đã tồn tại.`);
            }
            if (error.name === "ValidationError") {
                throw new ApiError(400, error.message);
            }
            throw new ApiError(500, "Lỗi khi tạo NXB: " + error.message);
        }
    }

    /**
     * Tìm kiếm NXB
     * @param {object} filter Bộ lọc
     * @returns {Promise<Array>}
     */
    async find(filter) {
        return await NhaXuatBan.find(filter);
    }

    /**
     * Tìm theo Tên NXB
     * @param {string} ten Tên NXB
     * @returns {Promise<Array>}
     */
    async findByTenNXB(ten) {
        return await this.find({ 
            tenNXB: { $regex: new RegExp(ten), $options: "i" } 
        });
    }

    /**
     * Tìm theo ID
     * @param {string} id ID của tài liệu
     * @returns {Promise<object|null>}
     */
    async findById(id) {
        return await NhaXuatBan.findById(id);
    }

    /**
     * Cập nhật NXB
     * @param {string} id ID của tài liệu
     * @param {object} payload Dữ liệu cập nhật
     * @returns {Promise<object|null>}
     */
    async update(id, payload) {
        if (payload.maNXB) { // Không cho cập nhật mã
            delete payload.maNXB;
        }
        return await NhaXuatBan.findByIdAndUpdate(id, payload, { 
            new: true, 
            runValidators: true 
        });
    }

    /**
     * Xóa NXB
     * @param {string} id ID của tài liệu
     * @returns {Promise<object|null>}
     */
    async delete(id) {
        return await NhaXuatBan.findByIdAndDelete(id);
    }

    /**
     * Xóa tất cả
     * @returns {Promise<number>}
     */
    async deleteAll() {
        const result = await NhaXuatBan.deleteMany({});
        return result.deletedCount;
    }
}

export default new NhaXuatBanService();