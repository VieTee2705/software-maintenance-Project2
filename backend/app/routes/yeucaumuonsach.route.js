import express from "express";
import * as yeuCauMuonSachController from "../controllers/yeucaumuonsach.controller.js";
import {
  verifyToken,
  requireRole,
  requireSelfOrRole,
} from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import {
  validateBorrowRequestCreate,
  validateBorrowStatusUpdate,
} from "../validators/schemas.validator.js";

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
    validateBody(validateBorrowRequestCreate),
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
    validateBody(validateBorrowStatusUpdate),
    yeuCauMuonSachController.updateStatus
  );

export default router;
