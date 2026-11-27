import express from "express";
import * as nhanvienController from "../controllers/nhanvien.controller.js";
import {
  verifyToken,
  requireRole,
  requireSelfOrRole,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.route("/login").post(nhanvienController.login);

router
  .route("/")
  .get(verifyToken, requireRole("admin"), nhanvienController.findAll)
  .post(verifyToken, requireRole("admin"), nhanvienController.create)
  .delete(verifyToken, requireRole("admin"), nhanvienController.deleteAll);

router
  .route("/:id")
  .get(verifyToken, requireSelfOrRole("admin"), nhanvienController.findOne)
  .put(verifyToken, requireSelfOrRole("admin"), nhanvienController.update)
  .delete(verifyToken, requireRole("admin"), nhanvienController.deleteOne);

export default router;
