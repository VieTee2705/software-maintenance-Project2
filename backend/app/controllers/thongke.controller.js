import ThongKeService from "../services/thongke.service.js";
import ApiError from "../api-error.js";
import { buildCsvBuffer, buildXlsxBuffer } from "../utils/exportReport.js";

/**
 * Lấy dữ liệu thống kê tổng quan cho Dashboard quản trị
 */
export const getOverview = async (req, res, next) => {
  try {
    const overview = await ThongKeService.getOverview();
    return res.json({
      message: "Lấy thống kê tổng quan thành công",
      data: overview,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi tổng hợp thống kê: " + error.message));
  }
};

/**
 * Xuất báo cáo danh sách mượn trả / sách / độc giả ra Excel (.xlsx) hoặc CSV (.csv)
 */
export const exportReport = async (req, res, next) => {
  try {
    const type = String(req.query.type || "muonsach").toLowerCase();
    const format = String(req.query.format || "xlsx").toLowerCase();

    if (!["muonsach", "sach", "docgia"].includes(type)) {
      return next(
        new ApiError(400, "Loại báo cáo không hợp lệ (chấp nhận: muonsach, sach, docgia)")
      );
    }
    if (!["xlsx", "csv"].includes(format)) {
      return next(
        new ApiError(400, "Định dạng xuất không hợp lệ (chấp nhận: xlsx, csv)")
      );
    }

    const { sheetName, fileBase, headers, rows } =
      await ThongKeService.getExportData(type);

    if (format === "csv") {
      const csvBuf = buildCsvBuffer(headers, rows);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileBase}.csv"`
      );
      return res.send(csvBuf);
    }

    const xlsxBuf = buildXlsxBuffer(sheetName, headers, rows);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileBase}.xlsx"`
    );
    return res.send(xlsxBuf);
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi xuất báo cáo: " + error.message));
  }
};
