import express from "express";
import * as nhaxuatbanController from "../controllers/nhaxuatban.controller.js";
import { verifyToken, requireRole } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { validatePublisherPayload } from "../validators/schemas.validator.js";

const router = express.Router();

router
  .route("/")
  .get(nhaxuatbanController.findAll)
  .post(
    verifyToken,
    requireRole("admin", "nhanvien"),
    validateBody((b) => validatePublisherPayload(b, false)),
    nhaxuatbanController.create
  )
  .delete(verifyToken, requireRole("admin"), nhaxuatbanController.deleteAll);

router
  .route("/:id")
  .get(nhaxuatbanController.findOne)
  .put(
    verifyToken,
    requireRole("admin", "nhanvien"),
    validateBody((b) => validatePublisherPayload(b, true)),
    nhaxuatbanController.update
  )
  .delete(verifyToken, requireRole("admin", "nhanvien"), nhaxuatbanController.deleteOne);

export default router;
