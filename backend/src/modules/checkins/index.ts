import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { PERMISSIONS } from "../../config/constants.js";
import { validateBody, validateQuery } from "../../middleware/validate.js";
import { checkinsController } from "./controller.js";
import { createCheckInSchema, listCheckInsQuerySchema } from "./schemas.js";

export const checkinsRouter = Router();

checkinsRouter.use(authenticate);

checkinsRouter.get(
  "/",
  validateQuery(listCheckInsQuerySchema),
  checkinsController.list,
);
checkinsRouter.post(
  "/",
  requirePermission(PERMISSIONS.CHECKIN_CREATE),
  validateBody(createCheckInSchema),
  checkinsController.create,
);
