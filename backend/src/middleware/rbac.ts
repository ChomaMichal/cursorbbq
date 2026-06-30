import type { NextFunction, Request, Response } from "express";
import type { Permission } from "../config/constants.js";
import { getEffectivePermissions } from "../lib/permissions.js";
import { AppError } from "./errorHandler.js";

/** Requires `req.user` (set by authenticate) and checks effective permissions. */
export function requirePermission(permission: Permission) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    try {
      const effective = await getEffectivePermissions(req.user.id);
      if (!effective.includes(permission)) {
        next(new AppError(403, "Insufficient permissions"));
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
