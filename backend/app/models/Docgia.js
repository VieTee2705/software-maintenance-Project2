//models/DocGia.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const BCRYPT_REGEX = /^\$2[aby]\$\d{2}\$/;

const docGiaSchema = new mongoose.Schema(
  {
    maDocGia: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    hoLot: { type: String, required: true },
    tenDocGia: { type: String, required: true },
    diaChi: { type: String },
    dienThoai: { type: String },
    email: { type: String, required: true, unique: true },
    gioiTinh: {
      type: String,
      enum: ["Nam", "Nu", "Nữ", "Khac"],
      default: "Nam",
    },
    ngaySinh: { type: Date, required: true, default: Date.now },
  },
  {
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

docGiaSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  if (BCRYPT_REGEX.test(this.password)) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

docGiaSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (!update) return next();
  const rawPass = update.password ?? update.$set?.password;
  if (rawPass && !BCRYPT_REGEX.test(rawPass)) {
    const hashed = await bcrypt.hash(rawPass, 10);
    if (update.password !== undefined) update.password = hashed;
    if (update.$set?.password !== undefined) update.$set.password = hashed;
  }
  next();
});

docGiaSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  if (BCRYPT_REGEX.test(this.password)) {
    return await bcrypt.compare(candidatePassword, this.password);
  }
  return this.password === candidatePassword;
};

docGiaSchema.index({ tenDocGia: 1, hoLot: 1 });

const DocGia = mongoose.model("DocGia", docGiaSchema);
export default DocGia;
