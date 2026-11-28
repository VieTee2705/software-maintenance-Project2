// backend/app/models/NhanVien.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const BCRYPT_REGEX = /^\$2[aby]\$\d{2}\$/;

const NhanVienSchema = new mongoose.Schema(
  {
    MSNV: { type: String, unique: true, required: true },
    HoTenNV: { type: String, required: true },
    Password: { type: String, required: true, minlength: 8 },
    Chucvu: {
      type: String,
      enum: ["admin", "nhanvien"],
      default: "nhanvien",
      required: true,
    },
    Diachi: { type: String, required: true },
    SoDienThoai: {
      type: String,
      required: true,
      match: [/^[0-9]{9,12}$/, "Số điện thoại không hợp lệ"],
    },
  },
  {
    toJSON: {
      transform(_doc, ret) {
        delete ret.Password;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.Password;
        return ret;
      },
    },
  }
);

NhanVienSchema.pre("save", async function (next) {
  if (!this.isModified("Password") || !this.Password) return next();
  if (BCRYPT_REGEX.test(this.Password)) return next();
  this.Password = await bcrypt.hash(this.Password, 10);
  next();
});

NhanVienSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (!update) return next();
  const rawPass = update.Password ?? update.$set?.Password;
  if (rawPass && !BCRYPT_REGEX.test(rawPass)) {
    const hashed = await bcrypt.hash(rawPass, 10);
    if (update.Password !== undefined) update.Password = hashed;
    if (update.$set?.Password !== undefined) update.$set.Password = hashed;
  }
  next();
});

NhanVienSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.Password) return false;
  if (BCRYPT_REGEX.test(this.Password)) {
    return await bcrypt.compare(candidatePassword, this.Password);
  }
  return this.Password === candidatePassword;
};

NhanVienSchema.index({ Chucvu: 1, HoTenNV: 1 });

const NhanVien = mongoose.model("NhanVien", NhanVienSchema);
export default NhanVien;
