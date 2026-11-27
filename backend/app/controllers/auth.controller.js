import NhanVien from "../models/NhanVien.js";
import DocGia from "../models/Docgia.js";
import { signAccessToken } from "../middleware/auth.middleware.js";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ tài khoản và mật khẩu" });
    }

    // --- TRƯỜNG HỢP 1: KIỂM TRA ĐỘC GIẢ (Email hoặc Mã độc giả) ---
    const docGia = await DocGia.findOne({
      $or: [{ email: username }, { maDocGia: username }],
    });

    if (docGia) {
      const isMatch = await docGia.comparePassword(password);
      if (isMatch) {
        const userInfo = docGia.toObject();
        const token = signAccessToken({
          id: String(docGia._id),
          maDocGia: docGia.maDocGia,
          role: "docgia",
        });

        return res.status(200).json({
          user: userInfo,
          role: "docgia",
          token,
          message: "Đăng nhập thành công (Độc giả)",
        });
      }
      return res.status(401).json({ message: "Mật khẩu không chính xác" });
    }

    // --- TRƯỜNG HỢP 2: KIỂM TRA NHÂN VIÊN (Dùng MSNV) ---
    const nhanVien = await NhanVien.findOne({ MSNV: username });

    if (nhanVien) {
      const isMatch = await nhanVien.comparePassword(password);
      if (isMatch) {
        const userInfo = nhanVien.toObject();
        const token = signAccessToken({
          id: String(nhanVien._id),
          MSNV: nhanVien.MSNV,
          Chucvu: nhanVien.Chucvu,
          role: nhanVien.Chucvu,
        });

        return res.status(200).json({
          user: userInfo,
          role: nhanVien.Chucvu,
          token,
          message: "Đăng nhập thành công (Nhân viên)",
        });
      }
      return res.status(401).json({ message: "Mật khẩu không chính xác" });
    }

    // --- TRƯỜNG HỢP 3: KHÔNG TÌM THẤY TÀI KHOẢN ---
    return res.status(404).json({ message: "Tài khoản không tồn tại" });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Lỗi máy chủ nội bộ" });
  }
};
