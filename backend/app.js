// app.js
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import ApiError from "./app/api-error.js";
import nhanVienRouter from "./app/routes/nhanvien.route.js";
import docGiaRouter from "./app/routes/docgia.route.js";
import nhaXuatBanRouter from "./app/routes/nhaxuatban.route.js";
import sachRouter from "./app/routes/sach.route.js";
import authRouter from "./app/routes/auth.route.js";
import yeuCauMuonSachRouter from "./app/routes/yeucaumuonsach.route.js";
import thongKeRouter from "./app/routes/thongke.route.js";
import {
  normalizeRequestPayload,
  responseEnvelopeMiddleware,
} from "./app/middleware/contract.middleware.js";
import { httpRequestLogger } from "./app/middleware/requestLogger.middleware.js";
import logger from "./app/utils/logger.js";
import { openApiSpec, renderSwaggerHtml } from "./app/docs/openapi.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

// --- Cấu hình Middleware ---
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
  : true;
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(httpRequestLogger);
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// --- Tài liệu OpenAPI / Swagger ---
app.get("/api-docs.json", (_req, res) => {
  res.json(openApiSpec);
});
app.get("/api-docs", (_req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(renderSwaggerHtml("/api-docs.json"));
});

// --- Router API chuẩn hóa hợp đồng JSON & Versioning ---
const apiRouter = express.Router();
apiRouter.use(responseEnvelopeMiddleware);
apiRouter.use(normalizeRequestPayload);

apiRouter.use("/nhanvien", nhanVienRouter);
apiRouter.use("/docgia", docGiaRouter);
apiRouter.use("/nhaxuatban", nhaXuatBanRouter);
apiRouter.use("/sach", sachRouter);
apiRouter.use("/yeucaumuonsach", yeuCauMuonSachRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/thongke", thongKeRouter);

// Route cơ bản
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Chào mừng đến với ứng dụng quản lý thư viện.",
    data: { version: "v1", baseUrl: "/api/v1" },
    meta: { apiVersion: "v1", timestamp: new Date().toISOString() },
  });
});

// Gắn đồng thời phiên bản chuẩn /api/v1 và alias tương thích /api
app.use("/api/v1", apiRouter);
app.use("/api", apiRouter);

// --- Xử lý lỗi tập trung ---
app.use((req, res, next) => {
  return next(new ApiError(404, "Không tìm thấy tài nguyên"));
});

app.use((err, req, res, next) => {
  const statusCode = typeof err.statusCode === "number" ? err.statusCode : 500;
  const message = err.message || "Lỗi nội bộ server";

  if (statusCode >= 500) {
    logger.error(message, {
      statusCode,
      method: req.method,
      url: req.originalUrl,
      stack: err.stack,
      user: req.user || null,
    });
  } else {
    logger.warn(message, {
      statusCode,
      method: req.method,
      url: req.originalUrl,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      statusCode,
      details: err.details || null,
    },
    meta: {
      apiVersion: "v1",
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    },
  });
});

export default app;
