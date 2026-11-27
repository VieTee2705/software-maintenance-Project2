import express from "express";
import * as docgiaController from "../controllers/docgia.controller.js";
import {
  verifyToken,
  requireRole,
  requireSelfOrRole,
} from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { validateReaderPayload } from "../validators/schemas.validator.js";

const router = express.Router();

router.route("/login").post(docgiaController.login);

router
  .route("/")
  .get(verifyToken, requireRole("admin", "nhanvien"), docgiaController.findAll)
  .post(validateBody((b) => validateReaderPayload(b, false)), docgiaController.create2)
  .delete(verifyToken, requireRole("admin"), docgiaController.deleteAll);

router
  .route("/:id")
  .get(verifyToken, requireSelfOrRole("admin", "nhanvien"), docgiaController.findOne)
  .put(
    verifyToken,
    requireSelfOrRole("admin", "nhanvien"),
    validateBody((b) => validateReaderPayload(b, true)),
    docgiaController.update
  )
  .delete(verifyToken, requireRole("admin", "nhanvien"), docgiaController.deleteOne);

export default router;
