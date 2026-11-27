// models/TheoDoiMuonSach.js
import mongoose from 'mongoose';

const TheoDoiMuonSachSchema = new mongoose.Schema(
  {
    MaDocGia: { type: String, required: true },
    MaSach: { type: String, required: true },
    NgayMuon: { type: Date, required: true },
    NgayTra: { type: Date } // optional
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

TheoDoiMuonSachSchema.virtual("ThongTinDocGia", {
  ref: "DocGia",
  localField: "MaDocGia",
  foreignField: "maDocGia",
  justOne: true,
});

TheoDoiMuonSachSchema.virtual("ThongTinSach", {
  ref: "Sach",
  localField: "MaSach",
  foreignField: "MaSach",
  justOne: true,
});

TheoDoiMuonSachSchema.index({ MaDocGia: 1, NgayMuon: -1 });
TheoDoiMuonSachSchema.index({ MaSach: 1, NgayTra: 1 });

const TheoDoiMuonSach = mongoose.model('TheoDoiMuonSach', TheoDoiMuonSachSchema);
export default TheoDoiMuonSach;