import express from "express";
import * as sachController from "../controllers/sach.controller.js";
import upload from "../middleware/upload.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(sachController.findAll)
  .post(
    verifyToken,
    requireRole("admin", "nhanvien"),
    upload.single("HinhAnh"),
    sachController.create
  )
  .delete(verifyToken, requireRole("admin"), sachController.deleteAll);

router
  .route("/:id")
  .get(sachController.findOne)
  .put(
    verifyToken,
    requireRole("admin", "nhanvien"),
    upload.single("HinhAnh"),
    sachController.update
  )
  .delete(verifyToken, requireRole("admin", "nhanvien"), sachController.deleteOne);

export default router;
