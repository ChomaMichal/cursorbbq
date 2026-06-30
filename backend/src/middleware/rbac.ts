import type { NextFunction, Request, Response } from "express";
import type { Permission } from "../config/constants.js";
import { AppError } from "./errorHandler.js";

/**
 * Requires `req.user` (set by authenticate) and checks effective permissions.
 * Permission resolution (base role + dynamic grants) lands in roadmap step 2.
 */
export function requirePermission(_permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    // TODO(step-2): resolve effective permissions from role + PermissionGrant rows
    next(new AppError(501, "RBAC not implemented yet"));
  };
}
