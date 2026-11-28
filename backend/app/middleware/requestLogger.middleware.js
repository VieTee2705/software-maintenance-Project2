import logger from "../utils/logger.js";

/**
 * Middleware ghi nhận nhật ký truy cập HTTP và thời gian phản hồi
 */
export const httpRequestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const roundedMs = Number(durationMs.toFixed(2));
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: roundedMs,
      user: req.user
        ? {
            id: req.user.id,
            role: req.user.role || req.user.Chucvu,
            code: req.user.MSNV || req.user.maDocGia,
          }
        : null,
    };

    if (roundedMs >= 1000) {
      logger.warn(`Slow HTTP request: ${req.method} ${req.originalUrl}`, meta);
    } else {
      logger.info(`HTTP ${req.method} ${req.originalUrl} -> ${res.statusCode}`, meta);
    }
  });

  next();
};
