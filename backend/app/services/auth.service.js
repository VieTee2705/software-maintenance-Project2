import DocGia from "../models/Docgia.js";
import NhanVien from "../models/NhanVien.js";
import ApiError from "../api-error.js";
import { signAccessToken } from "../middleware/auth.middleware.js";

class AuthService {
  /**
   * Đăng nhập hợp nhất cho Độc giả (email hoặc maDocGia) và Nhân viên (MSNV)
   */
  async login(username, password) {
    if (!username || !password) {
      throw new ApiError(400, "Vui lòng nhập đầy đủ tài khoản và mật khẩu");
    }

    const docGia = await DocGia.findOne({
      $or: [{ email: username }, { maDocGia: username }],
    });

    if (docGia) {
      const isMatch = await docGia.comparePassword(password);
      if (!isMatch) {
        throw new ApiError(401, "Mật khẩu không chính xác");
      }
      const token = signAccessToken({
        id: String(docGia._id),
        maDocGia: docGia.maDocGia,
        role: "docgia",
      });
      return {
        user: docGia.toObject(),
        role: "docgia",
        token,
        message: "Đăng nhập thành công (Độc giả)",
      };
    }

    const nhanVien = await NhanVien.findOne({ MSNV: username });
    if (nhanVien) {
      const isMatch = await nhanVien.comparePassword(password);
      if (!isMatch) {
        throw new ApiError(401, "Mật khẩu không chính xác");
      }
      const token = signAccessToken({
        id: String(nhanVien._id),
        MSNV: nhanVien.MSNV,
        Chucvu: nhanVien.Chucvu,
        role: nhanVien.Chucvu,
      });
      return {
        user: nhanVien.toObject(),
        role: nhanVien.Chucvu,
        token,
        message: "Đăng nhập thành công (Nhân viên)",
      };
    }

    throw new ApiError(404, "Tài khoản không tồn tại");
  }
}

export default new AuthService();
