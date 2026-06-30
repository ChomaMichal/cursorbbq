import { Router } from "express";
import { PERMISSIONS } from "../../config/constants.js";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validateBody, validateParams } from "../../middleware/validate.js";
import { permissionsController } from "./controller.js";
import { grantPermissionSchema, revokeGrantParamsSchema } from "./schemas.js";

export const permissionsRouter = Router();

permissionsRouter.use(authenticate);

permissionsRouter.get("/", permissionsController.list);
permissionsRouter.post(
  "/",
  requirePermission(PERMISSIONS.PERMISSION_GRANT),
  validateBody(grantPermissionSchema),
  permissionsController.grant,
);
permissionsRouter.delete(
  "/:granteeUserId/:permission",
  requirePermission(PERMISSIONS.PERMISSION_GRANT),
  validateParams(revokeGrantParamsSchema),
  permissionsController.revoke,
);
