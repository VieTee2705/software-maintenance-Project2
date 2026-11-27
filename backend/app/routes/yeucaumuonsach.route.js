import express from "express";
import * as yeuCauMuonSachController from "../controllers/yeucaumuonsach.controller.js";
import {
  verifyToken,
  requireRole,
  requireSelfOrRole,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(
    verifyToken,
    requireRole("admin", "nhanvien"),
    yeuCauMuonSachController.findAll
  )
  .post(
    verifyToken,
    requireRole("docgia"),
    yeuCauMuonSachController.create
  );

router
  .route("/history/:maDocGia")
  .get(
    verifyToken,
    requireSelfOrRole("admin", "nhanvien"),
    yeuCauMuonSachController.getHistoryByUser
  );

router
  .route("/:id")
  .put(
    verifyToken,
    requireRole("admin", "nhanvien"),
    yeuCauMuonSachController.updateStatus
  );

export default router;
