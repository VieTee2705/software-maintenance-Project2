import express from "express";
import * as nhanvienController from "../controllers/nhanvien.controller.js";
import {
  verifyToken,
  requireRole,
  requireSelfOrRole,
} from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { validateStaffPayload } from "../validators/schemas.validator.js";

const router = express.Router();

router.route("/login").post(nhanvienController.login);

router
  .route("/")
  .get(verifyToken, requireRole("admin"), nhanvienController.findAll)
  .post(
    verifyToken,
    requireRole("admin"),
    validateBody((b) => validateStaffPayload(b, false)),
    nhanvienController.create
  )
  .delete(verifyToken, requireRole("admin"), nhanvienController.deleteAll);

router
  .route("/:id")
  .get(verifyToken, requireSelfOrRole("admin"), nhanvienController.findOne)
  .put(
    verifyToken,
    requireSelfOrRole("admin"),
    validateBody((b) => validateStaffPayload(b, true)),
    nhanvienController.update
  )
  .delete(verifyToken, requireRole("admin"), nhanvienController.deleteOne);

export default router;
