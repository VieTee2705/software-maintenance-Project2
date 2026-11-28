import AuthService from "../services/auth.service.js";
import ApiError from "../api-error.js";

/**
 * Xử lý đăng nhập hệ thống (Độc giả & Nhân viên)
 */
export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    const result = await AuthService.login(username, password);
    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, "Lỗi máy chủ nội bộ"));
  }
};
