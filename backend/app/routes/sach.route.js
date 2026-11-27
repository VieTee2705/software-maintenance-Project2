import express from "express";
import * as sachController from "../controllers/sach.controller.js";
import upload from "../middleware/upload.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { validateBookPayload } from "../validators/schemas.validator.js";
import { normalizeRequestPayload } from "../middleware/contract.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(sachController.findAll)
  .post(
    verifyToken,
    requireRole("admin", "nhanvien"),
    upload.single("HinhAnh"),
    normalizeRequestPayload,
    validateBody((b) => validateBookPayload(b, false)),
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
    normalizeRequestPayload,
    validateBody((b) => validateBookPayload(b, true)),
    sachController.update
  )
  .delete(verifyToken, requireRole("admin", "nhanvien"), sachController.deleteOne);

export default router;
