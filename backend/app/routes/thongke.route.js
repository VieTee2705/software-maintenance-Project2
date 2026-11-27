import express from "express";
import * as thongKeController from "../controllers/thongke.controller.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/overview",
  verifyToken,
  requireRole("admin", "nhanvien"),
  thongKeController.getOverview
);

router.get(
  "/export",
  verifyToken,
  requireRole("admin", "nhanvien"),
  thongKeController.exportReport
);

export default router;
