import express from "express";
import * as theodoimuonsachController from "../controllers/theodoimuonsach.controller.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(verifyToken, requireRole("admin", "nhanvien"), theodoimuonsachController.findAll)
  .post(verifyToken, requireRole("admin", "nhanvien"), theodoimuonsachController.create)
  .delete(verifyToken, requireRole("admin"), theodoimuonsachController.deleteAll);

router
  .route("/:id")
  .get(verifyToken, requireRole("admin", "nhanvien"), theodoimuonsachController.findOne)
  .put(verifyToken, requireRole("admin", "nhanvien"), theodoimuonsachController.update)
  .delete(verifyToken, requireRole("admin", "nhanvien"), theodoimuonsachController.deleteOne);

export default router;
