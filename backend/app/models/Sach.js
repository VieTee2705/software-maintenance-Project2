import mongoose from "mongoose";

const SachSchema = new mongoose.Schema(
  {
    MaSach: { type: String, unique: true, required: true },
    TenSach: { type: String, required: true },

    // --- BỔ SUNG CÁC TRƯỜNG SỐ (Bắt buộc phải khai báo) ---
    DonGia: { type: Number, default: 0 }, // Kiểu Number
    SoQuyen: { type: Number, default: 0 }, // Kiểu Number
    NamXuatBan: { type: Number }, // Kiểu Number

    // Các trường khác
    MaNXB: { type: String, required: true },
    TacGia: { type: String, required: true },
    HinhAnh: { type: String, required: false },
    MoTa: { type: String, default: "" },
  },
  {
    timestamps: true, // Tự động thêm createdAt, updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual populate (Giữ nguyên như bạn đã làm)
SachSchema.virtual("thongTinNXB", {
  ref: "NhaXuatBan",
  localField: "MaNXB",
  foreignField: "maNXB", // Đảm bảo bảng NXB có trường 'maNXB' (chữ thường/hoa phải khớp)
  justOne: true,
});

// Chỉ mục tối ưu truy vấn tìm kiếm, lọc và sắp xếp
SachSchema.index({ TenSach: 1 });
SachSchema.index({ MaNXB: 1, SoQuyen: 1 });
SachSchema.index({ TacGia: 1 });
SachSchema.index({ NamXuatBan: -1 });

const Sach = mongoose.model("Sach", SachSchema);
export default Sach;
