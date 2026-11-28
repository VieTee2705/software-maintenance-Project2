// app/controllers/docgia.controller.js
import DocGiaService from "../services/docgia.service.js";
import DocGia from "../models/Docgia.js";
import ApiError from "../api-error.js";
import { signAccessToken } from "../middleware/auth.middleware.js";
import logger from "../utils/logger.js";

export const create2 = async (req, res, next) => {
  if (
    !req.body?.hoLot ||
    !req.body?.tenDocGia ||
    !req.body?.email ||
    !req.body?.password
  ) {
    return next(
      new ApiError(400, "hoLot, tenDocGia, email và password là bắt buộc")
    );
  }
  try {
    const result = await DocGiaService.create(req.body);
    return res.status(201).send(result);
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, "Lỗi đăng ký: " + error.message));
  }
};

export const create = async (req, res, next) => {
  if (!req.body?.maDocGia || !req.body?.tenDocGia || !req.body?.email) {
    return next(new ApiError(400, "maDocGia, tenDocGia, và email là bắt buộc"));
  }
  try {
    const document = await DocGiaService.create(req.body);
    return res.status(201).send(document);
  } catch (error) {
    return next(error);
  }
};

export const findAll = async (req, res, next) => {
  let documents = [];
  try {
    const ten = req.query.Ten || req.query.ten; // Hỗ trợ cả ?Ten= và ?ten=
    if (ten) {
      documents = await DocGiaService.findByTen(ten);
    } else {
      documents = await DocGiaService.find({});
    }
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi truy xuất độc giả"));
  }
  return res.send(documents);
};

export const findOne = async (req, res, next) => {
  try {
    const document = await DocGiaService.findById(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    return res.send(document);
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi truy xuất độc giả với id=${req.params.id}`)
    );
  }
};

export const update = async (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const document = await DocGiaService.update(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    return res.send({ message: "Độc giả đã được cập nhật thành công" });
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi cập nhật độc giả với id=${req.params.id}`)
    );
  }
};

export const deleteOne = async (req, res, next) => {
  try {
    const document = await DocGiaService.delete(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    logger.audit("DELETE_READER", req.user, {
      readerId: req.params.id,
      maDocGia: document.maDocGia,
    });
    return res.send({ message: "Độc giả đã được xóa thành công" });
  } catch (error) {
    return next(
      new ApiError(500, `Không thể xóa độc giả với id=${req.params.id}`)
    );
  }
};

export const deleteAll = async (_req, res, next) => {
  try {
    const deletedCount = await DocGiaService.deleteAll();
    return res.send({
      message: `${deletedCount} độc giả đã được xóa thành công`,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi xóa tất cả độc giả"));
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, maDocGia, password } = req.body || {};
    const identifier = email || maDocGia;
    if (!identifier || !password) {
      return next(new ApiError(400, "Vui lòng nhập email/mã độc giả và mật khẩu"));
    }

    const docGia = await DocGia.findOne({
      $or: [{ email: identifier }, { maDocGia: identifier }],
    });

    if (!docGia) {
      return next(new ApiError(404, "Tài khoản độc giả không tồn tại!"));
    }

    const isMatch = await docGia.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, "Sai mật khẩu!"));
    }

    const info = docGia.toObject();
    const token = signAccessToken({
      id: String(docGia._id),
      maDocGia: docGia.maDocGia,
      role: "docgia",
    });

    return res.send({ user: info, role: "docgia", token });
  } catch (error) {
    return next(new ApiError(500, "Lỗi đăng nhập: " + error.message));
  }
};
