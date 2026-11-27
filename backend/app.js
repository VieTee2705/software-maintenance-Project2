// app.js
import express from "express";
import cors from "cors";
import ApiError from "./app/api-error.js";
import nhanVienRouter from "./app/routes/nhanvien.route.js";
import docGiaRouter from "./app/routes/docgia.route.js";
import nhaXuatBanRouter from "./app/routes/nhaxuatban.route.js";
import sachRouter from "./app/routes/sach.route.js";
import muonSachRouter from "./app/routes/theodoimuonsach.route.js";
import authRouter from "./app/routes/auth.route.js";
import yeuCauMuonSachRouter from "./app/routes/yeucaumuonsach.route.js";
import {
  normalizeRequestPayload,
  responseEnvelopeMiddleware,
} from "./app/middleware/contract.middleware.js";

const app = express();

// --- Cấu hình Middleware ---
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("public/uploads"));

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
apiRouter.use("/muonsach", muonSachRouter);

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
