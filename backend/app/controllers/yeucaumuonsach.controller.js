import YeuCauMuonSachService from "../services/yeucaumuonsach.service.js";
import ApiError from "../api-error.js";
import logger from "../utils/logger.js";

// Tạo yêu cầu mượn (User gửi từ giỏ hàng)
export const create = async (req, res, next) => {
  try {
    // req.body cần có: { MaDocGia: "...", DanhSachSach: [{MaSach: "...", TenSach: "..."}] }
    const document = await YeuCauMuonSachService.create(req.body);
    return res.status(201).send(document);
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, `Lỗi khi tạo yêu cầu mượn: ${error.message}`));
  }
};

// Lấy danh sách (Admin)
export const findAll = async (req, res, next) => {
  try {
    const documents = await YeuCauMuonSachService.findAll();
    return res.send(documents);
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, `Lỗi khi lấy danh sách: ${error.message}`));
  }
};

/**
 * Cập nhật trạng thái phiếu mượn (Admin / Nhân viên) và ghi nhận audit log
 */
export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { TrangThai } = req.body;
    const document = await YeuCauMuonSachService.updateStatus(id, TrangThai);

    if (!document) {
      return next(new ApiError(404, "Không tìm thấy yêu cầu"));
    }

    logger.audit("UPDATE_BORROW_STATUS", req.user, {
      requestId: id,
      trangThai: TrangThai,
    });

    return res.send({ message: "Cập nhật trạng thái thành công", document });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, `Lỗi cập nhật: ${error.message}`));
  }
};

export const getHistoryByUser = async (req, res, next) => {
  try {
    const { maDocGia } = req.params;

    // Gọi service tìm kiếm
    const documents = await YeuCauMuonSachService.findByMaDocGia(maDocGia);

    return res.send(documents);
  } catch (error) {
    return next(
      new ApiError(500, "Lỗi khi lấy lịch sử mượn: " + error.message)
    );
  }
};
