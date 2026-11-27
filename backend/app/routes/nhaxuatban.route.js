import express from "express";
import * as nhaxuatbanController from "../controllers/nhaxuatban.controller.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(nhaxuatbanController.findAll)
  .post(verifyToken, requireRole("admin", "nhanvien"), nhaxuatbanController.create)
  .delete(verifyToken, requireRole("admin"), nhaxuatbanController.deleteAll);

router
  .route("/:id")
  .get(nhaxuatbanController.findOne)
  .put(verifyToken, requireRole("admin", "nhanvien"), nhaxuatbanController.update)
  .delete(verifyToken, requireRole("admin", "nhanvien"), nhaxuatbanController.deleteOne);

export default router;
