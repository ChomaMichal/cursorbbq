import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { PERMISSIONS } from "../../config/constants.js";
import { validateBody, validateParams } from "../../middleware/validate.js";
import { teamsController } from "./controller.js";
import { createTeamSchema, teamIdParamSchema, updateTeamSchema } from "./schemas.js";

export const teamsRouter = Router();

teamsRouter.use(authenticate);

teamsRouter.get("/", teamsController.list);
teamsRouter.get("/:id", validateParams(teamIdParamSchema), teamsController.getById);
teamsRouter.post("/", requirePermission(PERMISSIONS.TEAM_MANAGE), validateBody(createTeamSchema), teamsController.create);
teamsRouter.patch("/:id", requirePermission(PERMISSIONS.TEAM_MANAGE), validateParams(teamIdParamSchema), validateBody(updateTeamSchema), teamsController.update);
teamsRouter.delete("/:id", requirePermission(PERMISSIONS.TEAM_MANAGE), validateParams(teamIdParamSchema), teamsController.remove);
