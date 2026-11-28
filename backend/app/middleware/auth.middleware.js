import jwt from "jsonwebtoken";
import ApiError from "../api-error.js";

export const getJwtSecret = () =>
  process.env.JWT_SECRET || "qlthuvien-dev-secret-key";

export const signAccessToken = (payload, expiresIn = "24h") =>
  jwt.sign(payload, getJwtSecret(), { expiresIn });

/**
 * Middleware xác thực JWT từ header Authorization: Bearer <token>
 */
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !String(authHeader).startsWith("Bearer ")) {
    return next(
      new ApiError(401, "Yêu cầu xác thực: Thiếu Authorization Bearer token")
    );
  }

  const token = String(authHeader).slice(7).trim();
  if (!token) {
    return next(new ApiError(401, "Token xác thực không hợp lệ"));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch (error) {
    return next(
      new ApiError(401, "Token không hợp lệ hoặc đã hết hạn")
    );
  }
};

/**
 * Middleware phân quyền RBAC theo vai trò (admin, nhanvien, docgia)
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Chưa xác thực người dùng"));
    }
    const userRole = req.user.role || req.user.Chucvu;
    if (!allowedRoles.includes(userRole)) {
      return next(
        new ApiError(403, "Bạn không có quyền truy cập chức năng này")
      );
    }
    return next();
  };
};

/**
 * Cho phép truy cập nếu là chính chủ tài nguyên hoặc thuộc vai trò được phép
 */
export const requireSelfOrRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Chưa xác thực người dùng"));
    }
    const userRole = req.user.role || req.user.Chucvu;
    if (allowedRoles.includes(userRole)) {
      return next();
    }

    const paramId = req.params.id;
    const paramMaDocGia = req.params.maDocGia;
    const isOwnerById = paramId && String(paramId) === String(req.user.id);
    const isOwnerByCode =
      paramMaDocGia &&
      (String(paramMaDocGia) === String(req.user.maDocGia) ||
        String(paramMaDocGia) === String(req.user.id));

    if (isOwnerById || isOwnerByCode) {
      return next();
    }

    return next(
      new ApiError(403, "Bạn không có quyền thao tác trên tài nguyên của người khác")
    );
  };
};
