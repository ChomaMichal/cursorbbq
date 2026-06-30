import { Router } from "express";
import { PERMISSIONS } from "../../config/constants.js";
import { authenticate } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validateBody, validateParams, validateQuery } from "../../middleware/validate.js";
import { commentsController } from "./controller.js";
import {
  commentIdParamSchema,
  createCommentSchema,
  listCommentsQuerySchema,
} from "./schemas.js";

export const commentsRouter = Router();

commentsRouter.use(authenticate);

commentsRouter.get(
  "/",
  validateQuery(listCommentsQuerySchema),
  commentsController.list,
);
commentsRouter.post(
  "/",
  requirePermission(PERMISSIONS.COMMENT_CREATE),
  validateBody(createCommentSchema),
  commentsController.create,
);
commentsRouter.delete(
  "/:id",
  validateParams(commentIdParamSchema),
  commentsController.remove,
);
