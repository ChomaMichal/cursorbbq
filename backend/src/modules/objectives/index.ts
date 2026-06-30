import { Router } from "express";
import { PERMISSIONS } from "../../config/constants.js";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validateBody, validateParams } from "../../middleware/validate.js";
import { objectivesController } from "./controller.js";
import {
  createObjectiveSchema,
  objectiveIdParamSchema,
  updateObjectiveSchema,
} from "./schemas.js";

export const objectivesRouter = Router();

objectivesRouter.use(authenticate);

objectivesRouter.get("/", objectivesController.list);
objectivesRouter.get(
  "/:id",
  validateParams(objectiveIdParamSchema),
  objectivesController.getById,
);
objectivesRouter.post(
  "/",
  requirePermission(PERMISSIONS.OKR_CREATE),
  validateBody(createObjectiveSchema),
  objectivesController.create,
);
objectivesRouter.patch(
  "/:id",
  validateParams(objectiveIdParamSchema),
  validateBody(updateObjectiveSchema),
  objectivesController.update,
);
objectivesRouter.delete(
  "/:id",
  validateParams(objectiveIdParamSchema),
  objectivesController.remove,
);
