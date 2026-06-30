import type { NextFunction, Request, Response } from "express";
import type { Permission } from "../../config/constants.js";
import { permissionsService } from "./service.js";

export const permissionsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(
        await permissionsService.list(req.user!.id, req.user!.role),
      );
    } catch (error) {
      next(error);
    }
  },

  async grant(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(201).json(
        await permissionsService.grant(req.user!.id, req.user!.role, req.body),
      );
    } catch (error) {
      next(error);
    }
  },

  async revoke(req: Request, res: Response, next: NextFunction) {
    try {
      await permissionsService.revoke(
        req.user!.id,
        req.user!.role,
        req.params.granteeUserId as string,
        req.params.permission as Permission,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
