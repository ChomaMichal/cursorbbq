import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validateBody, validateParams, validateQuery } from "../../middleware/validate.js";
import { keyResultsController } from "./controller.js";
import {
  createKeyResultSchema,
  keyResultIdParamSchema,
  listKeyResultsQuerySchema,
  updateKeyResultSchema,
} from "./schemas.js";

export const keyResultsRouter = Router();

keyResultsRouter.use(authenticate);

keyResultsRouter.get(
  "/",
  validateQuery(listKeyResultsQuerySchema),
  keyResultsController.list,
);
keyResultsRouter.get(
  "/:id",
  validateParams(keyResultIdParamSchema),
  keyResultsController.getById,
);
keyResultsRouter.post(
  "/",
  validateBody(createKeyResultSchema),
  keyResultsController.create,
);
keyResultsRouter.patch(
  "/:id",
  validateParams(keyResultIdParamSchema),
  validateBody(updateKeyResultSchema),
  keyResultsController.update,
);
keyResultsRouter.delete(
  "/:id",
  validateParams(keyResultIdParamSchema),
  keyResultsController.remove,
);
