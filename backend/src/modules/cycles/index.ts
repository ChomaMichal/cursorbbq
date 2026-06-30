import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { PERMISSIONS } from "../../config/constants.js";
import { validateBody, validateParams } from "../../middleware/validate.js";
import { cyclesController } from "./controller.js";
import {
  createCycleSchema,
  cycleIdParamSchema,
  updateCycleSchema,
} from "./schemas.js";

export const cyclesRouter = Router();

cyclesRouter.use(authenticate);

cyclesRouter.get("/", cyclesController.list);
cyclesRouter.get(
  "/:id",
  validateParams(cycleIdParamSchema),
  cyclesController.getById,
);
cyclesRouter.post(
  "/",
  requirePermission(PERMISSIONS.CYCLE_MANAGE),
  validateBody(createCycleSchema),
  cyclesController.create,
);
cyclesRouter.patch(
  "/:id",
  requirePermission(PERMISSIONS.CYCLE_MANAGE),
  validateParams(cycleIdParamSchema),
  validateBody(updateCycleSchema),
  cyclesController.update,
);
cyclesRouter.delete(
  "/:id",
  requirePermission(PERMISSIONS.CYCLE_MANAGE),
  validateParams(cycleIdParamSchema),
  cyclesController.remove,
);
