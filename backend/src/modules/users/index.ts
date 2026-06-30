import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { PERMISSIONS } from "../../config/constants.js";
import { validateBody, validateParams } from "../../middleware/validate.js";
import { usersController } from "./controller.js";
import { createUserSchema, updateUserSchema, userIdParamSchema } from "./schemas.js";

export const usersRouter = Router();

usersRouter.use(authenticate);
usersRouter.use(requirePermission(PERMISSIONS.USER_MANAGE));

usersRouter.get("/", usersController.list);
usersRouter.get("/:id", validateParams(userIdParamSchema), usersController.getById);
usersRouter.post("/", validateBody(createUserSchema), usersController.create);
usersRouter.patch("/:id", validateParams(userIdParamSchema), validateBody(updateUserSchema), usersController.update);
usersRouter.delete("/:id", validateParams(userIdParamSchema), usersController.remove);
